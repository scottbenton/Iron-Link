import Collaboration from "@tiptap/extension-collaboration";
import CollaborationCursor from "@tiptap/extension-collaboration-cursor";
import { Editor, Extension, Extensions } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { WebrtcProvider } from "y-webrtc";
import * as Y from "yjs";

import { getHueFromString, hslToHex } from "lib/getHueFromString";

import { ExtendedImageExtension } from "./ExtendedImageNode";
import { LogEntryNodeExtension } from "./LogEntryNode";
import { NoteMentionExtension } from "./NoteMentionExtension";
import { EmptyNoteTipExtension } from "./emptyNoteTip";
import { LeaveEditorExtension } from "./leaveEditorExtension";
import { GuideImagePasteGuard } from "./secrets/guideImagePasteGuard";

// What a secret block's own editor has: everything but the guard that keeps
// images from secrets out, since that is where they belong.
export const secretBlockExtensions = [
  StarterKit.configure({
    history: false,
  }),
  ExtendedImageExtension,
  NoteMentionExtension,
  LogEntryNodeExtension,
  LeaveEditorExtension,
];

export const defaultExtensions = [
  ...secretBlockExtensions,
  GuideImagePasteGuard,
];

export const rtcExtensions = (params: {
  doc?: Y.Doc;
  provider?: WebrtcProvider;
  userId?: string;
  userName?: string;
}) => {
  const { doc, provider, userId, userName } = params;

  const userColor = userId
    ? hslToHex(getHueFromString(userId), 70, 80)
    : "#d0d0d0";

  const extensions: Extensions = [...defaultExtensions, EmptyNoteTipExtension];
  // Without a provider, nobody else is in the room yet (its key is still
  // loading, or this user can't read it), and the editor still edits the doc.
  if (doc) {
    extensions.push(Collaboration.configure({ document: doc }));
  }
  if (doc && provider) {
    extensions.push(
      CollaborationCursor.configure({
        provider: provider,
        user: {
          name: userName ?? "Unknown User",
          color: userColor,
        },
        render: renderCollaboratorCaret,
      }),
    );
  }

  return extensions;
};

// Another writer's caret and name. Hidden from screen readers, which would
// otherwise read the name as part of the text.
function renderCollaboratorCaret(user: Record<string, string>) {
  const caret = document.createElement("span");
  caret.classList.add("collaboration-cursor__caret");
  caret.setAttribute("aria-hidden", "true");
  caret.style.borderColor = user.color;
  const label = document.createElement("div");
  label.classList.add("collaboration-cursor__label");
  label.style.backgroundColor = user.color;
  label.textContent = user.name;
  caret.append(label);
  return caret;
}

type CustomEnterExtensionOptions = {
  onEnter: (editor: Editor) => void;
};

type CustomEnterExtensionStorage = {
  onEnter: (editor: Editor) => void;
};

export const CustomEnterExtension = Extension.create<
  CustomEnterExtensionOptions,
  CustomEnterExtensionStorage
>({
  name: "custom-enter-extension",
  priority: 101,
  addOptions: () => {
    return {
      onEnter: () => {},
    };
  },
  addKeyboardShortcuts() {
    return {
      Enter: ({ editor }) => {
        this.options.onEnter(editor);
        return true;
      },
    };
  },
});
