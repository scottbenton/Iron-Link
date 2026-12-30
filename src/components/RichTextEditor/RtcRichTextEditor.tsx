import type { Editor as TTEditor } from "@tiptap/react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useTranslation } from "react-i18next";

import { useSnackbar } from "providers/SnackbarProvider";

import { useSetAnnouncement } from "stores/appState.store";
import { useUID } from "stores/auth.store";

import type { RichTextContentStore } from "services/richTextContent.service";
import { RichTextSecretsService } from "services/richTextSecrets.service";
import type { RoomKeySource } from "services/roomKeys.service";

import { Editor, EditorProps } from "./Editor";
import { type NoteRolls, SlashCommandExtension } from "./SlashCommandExtension";
import { useEmptyNoteTip } from "./emptyNoteTip";
import type {
  RichTextToolbarProps,
  SecretsToolbarState,
} from "./richTextToolbar";
import { secretBlockExtensions } from "./rtcExtensions";
import { SecretBlockView } from "./secrets/SecretBlockView";
import { SecretBlocksExtension } from "./secrets/SecretBlocksExtension";
import {
  GUIDE_IMAGES_PASTED_EVENT,
  GuideImagesPastedDetail,
} from "./secrets/guideImagePasteGuard";
import {
  copyImageIntoSurface,
  fetchImageFile,
  guideImageNeedsCopy,
  toGuideImageSrc,
} from "./secrets/guideImages";
import {
  SecretsAnnouncement,
  SecretsController,
} from "./secrets/secretsController";
import {
  SecretsConfig,
  useSecretsCompanion,
} from "./secrets/useSecretsCompanion";
import { useAutoSaveRtcEditor } from "./useAutosaveRtcEditor";
import { useRoomKey } from "./useRoomKey";

export interface RtcRichTextEditorProps {
  id: string;
  roomPrefix: string;
  // Whose key locks the live room: the note's or entry's own, or a Guide key.
  roomKeySource: RoomKeySource;
  // Where the document is saved; saves merge with what is stored. Without
  // one, the editor is read-only.
  contentStore?: RichTextContentStore;
  onSaveError?: (error: unknown) => void;
  initialValue: Uint8Array;
  Toolbar: React.FC<RichTextToolbarProps>;
  // Guide-only secret blocks, for a Guide of this surface. Players' editors
  // get none, and nothing about secrets reaches them.
  secrets?: SecretsConfig | null;
  // The text's accessible name, such as the note's title. "Note text" by
  // default.
  label?: string;
  // Bordered, with the toolbar inside, for an editor among other inputs.
  outlined?: boolean;
  minHeight?: number;
  // Side padding for the text, so the editor can scroll at its column's edge.
  inset?: EditorProps["inset"];
  fill?: EditorProps["fill"];
  // Stores an image where everyone who reads this text can load it. An
  // image from a secret pasted into the text is copied there; without one
  // it is left out.
  uploadImage?: (file: File) => Promise<string>;
  // Rolls copied from a game log can be pasted here, so an empty note may
  // suggest it.
  rollTip?: boolean;
  // What typing "/" can roll. Keep it stable: a new function makes the
  // editor again. Without one, "/" is ordinary text.
  getRolls?: () => NoteRolls;
  // Hands out the editor once it exists, so something elsewhere on the page
  // can add to the text. What it returns runs when that editor goes.
  onEditor?: (editor: TTEditor) => () => void;
}

export function RtcRichTextEditor(props: RtcRichTextEditorProps) {
  const {
    id,
    roomPrefix,
    roomKeySource,
    contentStore,
    onSaveError,
    initialValue,
    Toolbar,
    outlined,
    minHeight,
    inset,
    fill,
    uploadImage,
    secrets,
    rollTip = false,
    getRolls,
    onEditor,
  } = props;

  const { t } = useTranslation();
  const noteTextLabel = t("notes.note-text", "Note text");
  const label = props.label || noteTextLabel;
  const { error } = useSnackbar();
  const setAnnouncement = useSetAnnouncement();
  const uid = useUID();

  const readOnly = !contentStore;
  const roomKey = useRoomKey(roomKeySource);

  // Secrets are edited exactly where the surface is: a Guide who can't edit
  // the note can't add, change or delete its secrets either.
  const companion = useSecretsCompanion(secrets ?? null, {
    readOnly,
    onSaveError,
  });
  const surfaceRef = useRef(secrets?.surface);
  surfaceRef.current = secrets?.surface;
  const uploadImageRef = useRef(uploadImage);
  uploadImageRef.current = uploadImage;
  const refusedMessage = t(
    "notes.secrets.image-paste-refused",
    "Images from a secret can't be pasted here, so they were left out.",
  );
  const refusedMessageRef = useRef(refusedMessage);
  refusedMessageRef.current = refusedMessage;
  const publishFailedMessage = t(
    "notes.secrets.image-publish-failed",
    "An image from a secret couldn't be copied into the note, so it was left out.",
  );
  const publishFailedMessageRef = useRef(publishFailedMessage);
  publishFailedMessageRef.current = publishFailedMessage;
  const copyFailedMessage = t(
    "notes.secrets.image-copy-failed",
    "An image couldn't be moved into the secret's private storage. Players can still open it from its old link.",
  );
  const copyFailedMessageRef = useRef(copyFailedMessage);
  copyFailedMessageRef.current = copyFailedMessage;
  const secretLabel = t("notes.secrets.text-label", "Secret text");
  const secretAnnouncements: Record<SecretsAnnouncement, string> = {
    entered: t("notes.secrets.entered", "Secret"),
    left: t("notes.secrets.left", "Back in note"),
    deleted: t("notes.secrets.deleted", "Secret deleted"),
  };
  const announceSecretRef = useRef<(event: SecretsAnnouncement) => void>(
    () => {},
  );
  announceSecretRef.current = (event) =>
    setAnnouncement(secretAnnouncements[event]);

  const controller = useMemo(
    () =>
      companion.doc
        ? new SecretsController({
            companion: companion.doc,
            userId: uid,
            blockExtensions: getRolls
              ? [
                  ...secretBlockExtensions,
                  SlashCommandExtension.configure({ getRolls, secret: true }),
                ]
              : secretBlockExtensions,
            readOnly,
            label: secretLabel,
            announce: (event) => announceSecretRef.current(event),
            // A note image or another surface's secret image that lands in
            // a block is copied into this surface's private storage.
            images: {
              needsCopy: (src) =>
                !!surfaceRef.current &&
                guideImageNeedsCopy(surfaceRef.current, src),
              copy: (src) =>
                surfaceRef.current
                  ? copyImageIntoSurface(surfaceRef.current, src)
                  : Promise.reject(new Error("No surface")),
              onCopyFailed: () => error(copyFailedMessageRef.current),
            },
          })
        : null,
    // The user only changes on sign-out, which closes the editor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [companion.doc, readOnly, getRolls],
  );
  useEffect(() => () => controller?.destroy(), [controller]);

  const controllerRef = useRef(controller);
  controllerRef.current = controller;
  const hasSecrets = !!secrets;
  // Stable for the editor's life: the controller is read when needed.
  const extensions = useMemo(
    () => [
      ...(hasSecrets
        ? [
            SecretBlocksExtension.configure({
              getController: () => controllerRef.current,
            }),
          ]
        : []),
      ...(getRolls ? [SlashCommandExtension.configure({ getRolls })] : []),
    ],
    [hasSecrets, getRolls],
  );

  const { editor, saving, saveFailed } = useAutoSaveRtcEditor({
    documentId: id,
    roomName: `${roomPrefix}-${id}`,
    roomKey,
    initialValue,
    contentStore,
    onSaveError,
    extensions,
    label,
  });

  useEmptyNoteTip(editor, {
    noteId: id,
    rolls: rollTip,
    secrets: !!secrets?.canInsert,
    slashCommands: !!getRolls,
  });

  // useEditor can render an editor it has already replaced and destroyed;
  // only the one in use is handed out.
  useEffect(() => {
    if (!editor || editor.isDestroyed || !onEditor) return;
    return onEditor(editor);
  }, [editor, onEditor]);

  // An image from a secret pasted into the text gets a public copy, since
  // the private one is out of players' reach.
  useEffect(() => {
    if (!editor) return;
    const dom = editor.view.dom;
    const onPasted = (event: Event) => {
      const { srcs, place } = (event as CustomEvent<GuideImagesPastedDetail>)
        .detail;
      const upload = uploadImageRef.current;
      if (!upload) {
        error(refusedMessageRef.current);
        return;
      }
      event.preventDefault();
      Promise.allSettled(
        srcs.map((src) => fetchImageFile(src).then(upload)),
      ).then((results) => {
        const published = results.flatMap((result) =>
          result.status === "fulfilled" ? [result.value] : [],
        );
        results.forEach((result) => {
          if (result.status === "rejected") console.error(result.reason);
        });
        place(published);
        if (published.length < srcs.length) {
          error(publishFailedMessageRef.current);
        }
      });
    };
    dom.addEventListener(GUIDE_IMAGES_PASTED_EVENT, onPasted);
    return () => dom.removeEventListener(GUIDE_IMAGES_PASTED_EVENT, onPasted);
  }, [editor, error]);

  useEffect(() => {
    if (!controller || !editor) return;
    controller.attachShared(editor);
    return () => controller.detachShared(editor);
  }, [controller, editor]);

  const subscribe = useCallback(
    (listener: () => void) => controller?.subscribe(listener) ?? (() => {}),
    [controller],
  );
  const snapshot = useSyncExternalStore(
    subscribe,
    () => controller?.getSnapshot() ?? null,
  );
  const blocks = useMemo(
    () => controller?.getBlocks() ?? [],
    // The snapshot changes whenever the blocks do.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [controller, snapshot?.version],
  );
  const activeBlockEditor = snapshot?.activeBlockId
    ? (controller?.getActiveEditor() ?? null)
    : null;

  // The shared editor re-renders on its own transactions; follow its
  // selection here too, for Make secret.
  const [hasSelection, setHasSelection] = useState(false);
  useEffect(() => {
    if (!editor || !controller) return;
    const update = () => setHasSelection(!editor.state.selection.empty);
    editor.on("selectionUpdate", update);
    return () => {
      editor.off("selectionUpdate", update);
    };
  }, [editor, controller]);

  const surface = secrets?.surface;
  const secretsToolbar = useMemo<SecretsToolbarState | undefined>(() => {
    if (!controller || !secrets || !surface) return undefined;
    return {
      inSecret: !!activeBlockEditor,
      canInsert: secrets.canInsert && !readOnly,
      insertSecret: () => controller.insertSecret(),
      canMakeSecret:
        secrets.canInsert && !activeBlockEditor && !readOnly && hasSelection,
      makeSecret: () => controller.makeSecret(),
      uploadImage: (file) =>
        RichTextSecretsService.storeImage(surface, file).then(toGuideImageSrc),
    };
  }, [controller, secrets, surface, activeBlockEditor, readOnly, hasSelection]);

  const onBlockMounted = useCallback(
    (blockId: string) => controller?.takePendingFocus(blockId),
    [controller],
  );
  const deleteBlock = useCallback(
    (blockId: string) => controller?.deleteBlock(blockId),
    [controller],
  );

  return (
    <>
      <Editor
        editable={!readOnly}
        editor={editor}
        toolbarEditor={activeBlockEditor}
        secrets={secretsToolbar}
        saving={saving || companion.saving}
        saveFailed={saveFailed || companion.saveFailed}
        Toolbar={Toolbar}
        outlined={outlined}
        minHeight={minHeight}
        inset={inset}
        fill={fill}
        label={noteTextLabel}
      />
      {blocks.map((block) => (
        <SecretBlockView
          key={block.id}
          block={block}
          onMounted={onBlockMounted}
          sharedOnlyWith={secrets?.sharedOnlyWith ?? null}
          onDelete={readOnly ? undefined : deleteBlock}
        />
      ))}
    </>
  );
}
