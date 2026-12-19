import {
  Placeholder,
  type PlaceholderOptions,
} from "@tiptap/extension-placeholder";

export interface EmptyNoteTipStorage {
  tip: string;
}

/**
 * Draws `storage.tip` as the placeholder of an empty note, for people who
 * can edit it. Once the note holds anything, from this reader or another
 * writer, the tip is gone. Set the tip with `setEmptyNoteTip`.
 */
export const EmptyNoteTipExtension = Placeholder.extend<
  PlaceholderOptions,
  EmptyNoteTipStorage
>({
  name: "emptyNoteTip",
  addStorage() {
    return { tip: "" };
  },
}).configure({
  placeholder: ({ editor }) =>
    editor.isEmpty
      ? (editor.storage.emptyNoteTip as EmptyNoteTipStorage).tip
      : "",
});
