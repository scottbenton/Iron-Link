/**
 * Set on the root element while long text (a note) is being edited on a
 * phone. The page then flows as one column inside an AppShell that fits
 * above the keyboard, and nothing in it is sticky except an EditingToolbar.
 * Styles read it through Panda's `_textEditing` condition.
 */
export const TEXT_EDITING_ATTRIBUTE = "data-text-editing";

/** The height left above the keyboard, on the root with the attribute. */
export const TEXT_EDITING_HEIGHT_PROPERTY = "--text-editing-height";
