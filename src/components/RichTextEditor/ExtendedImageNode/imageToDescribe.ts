import type { Editor } from "@tiptap/react";

export interface ImageStorage {
  /** The src of an image just put in, whose alt text is asked for. */
  describeSrc: string | null;
}

/**
 * Puts an uploaded image at the caret and opens its alt text dialog, in
 * this editor only.
 */
export function insertImageToDescribe(editor: Editor, src: string) {
  const storage = editor.storage.image as ImageStorage | undefined;
  if (storage) storage.describeSrc = src;
  editor.chain().focus().setImage({ src }).run();
}

/** Whether the image showing `src` was just put in to be described. */
export function takeImageToDescribe(editor: Editor, src: string) {
  const storage = editor.storage.image as ImageStorage | undefined;
  if (!storage || storage.describeSrc !== src) return false;
  storage.describeSrc = null;
  return true;
}
