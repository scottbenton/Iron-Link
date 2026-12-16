import { useEffect, useMemo, useState } from "react";

import {
  RichTextToolbarProps,
  RtcRichTextEditor,
} from "components/RichTextEditor";
import { NotesEditingSheet } from "components/RichTextEditor/editingSheet/NotesEditingSheet";
import type { SecretsConfig } from "components/RichTextEditor/secrets/useSecretsCompanion";

import { Alert } from "ui/components/Alert";
import { useHeadingComponent } from "ui/components/HeadingOffset";
import { Skeleton } from "ui/components/Skeleton";
import { Text } from "ui/components/Text";
import { VisuallyHidden } from "ui/components/VisuallyHidden";
import { Box, Flex } from "ui/primitives";

import type { RichTextContentStore } from "services/richTextContent.service";
import type { RoomKeySource } from "services/roomKeys.service";

import { WorldNotesToolbar } from "./WorldNotesToolbar";

export interface WorldNotesEditorProps {
  // The document's id; also names the heading.
  id: string;
  // The section's heading and its loading label.
  heading: string;
  loadingLabel: string;
  // Separates live editing rooms: world Notes and entry Notes never share one.
  roomPrefix: string;
  // Whose key locks the live room.
  roomKeySource: RoomKeySource;
  canEdit: boolean;
  load: () => Promise<Uint8Array>;
  // Where edits are saved, merging with what is stored.
  contentStore: RichTextContentStore;
  uploadImage: (file: File) => Promise<string>;
  loadErrorMessage: string;
  onError: (cause: unknown) => void;
  // Guide-only secret blocks, for a Guide of this world.
  secrets?: SecretsConfig | null;
}

// Collaborative Notes for a world or an entry. Edited and saved like a game
// note; people who cannot edit read them with no toolbar, and see nothing at
// all while they are empty.
export function WorldNotesEditor(props: WorldNotesEditorProps) {
  const {
    id,
    heading,
    loadingLabel,
    roomPrefix,
    roomKeySource,
    canEdit,
    load,
    contentStore,
    uploadImage,
    loadErrorMessage,
    onError,
    secrets,
  } = props;
  const headingComponent = useHeadingComponent(2);
  const [content, setContent] = useState<Uint8Array>();
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    setContent(undefined);
    setLoadError(false);
    load()
      .then((loaded) => {
        if (active) setContent(loaded);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [load]);

  // The editor takes a component; keep it stable for this document.
  const Toolbar = useMemo(
    () =>
      function NotesToolbar({ editor, secrets }: RichTextToolbarProps) {
        return (
          <WorldNotesToolbar
            editor={editor}
            secrets={secrets}
            upload={(file) =>
              (secrets?.inSecret
                ? secrets.uploadImage(file)
                : uploadImage(file)
              ).catch((cause) => {
                onError(cause);
                throw cause;
              })
            }
          />
        );
      },
    [uploadImage, onError],
  );

  // A Guide may have secrets to read under empty Notes.
  if (!canEdit && !secrets && content && content.length === 0) return null;

  return (
    // Takes the rest of the page, so the whole space below the heading is
    // the text to click into, as in a note in the Notes tab.
    <Flex
      as="section"
      aria-labelledby={`${id}-notes`}
      direction="column"
      flex="1 0 auto"
    >
      <Text
        id={`${id}-notes`}
        as={headingComponent}
        variant="label"
        color="muted"
        css={{ marginBlockEnd: canEdit ? "0" : "2" }}
      >
        {heading}
      </Text>
      {loadError ? (
        <Alert tone="danger" role="alert">
          {loadErrorMessage}
        </Alert>
      ) : content ? (
        // Laid out like a note in the Notes tab: the toolbar strip above
        // plain text, and on a phone the whole visible window while being
        // edited.
        <Flex direction="column" flex="1 0 auto">
          <NotesEditingSheet>
            <Flex direction="column" flex="1 0 auto">
              <RtcRichTextEditor
                id={id}
                roomPrefix={roomPrefix}
                roomKeySource={roomKeySource}
                initialValue={content}
                contentStore={canEdit ? contentStore : undefined}
                onSaveError={onError}
                secrets={secrets}
                Toolbar={Toolbar}
                uploadImage={canEdit ? uploadImage : undefined}
                fill
                minHeight={120}
              />
            </Flex>
          </NotesEditingSheet>
        </Flex>
      ) : (
        <Box aria-busy="true">
          <VisuallyHidden>{loadingLabel}</VisuallyHidden>
          <Skeleton variant="rect" height={canEdit ? 160 : 48} />
        </Box>
      )}
    </Flex>
  );
}
