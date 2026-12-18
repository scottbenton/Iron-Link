import type { Editor } from "@tiptap/react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";

import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
} from "ui/components/Menu";
import { ToolbarMenuButton } from "ui/components/Toolbar";
import {
  DotsThreeIcon,
  ListNumbersIcon,
  MinusIcon,
  QuotesIcon,
  TextIndentIcon,
  TextOutdentIcon,
  TextStrikethroughIcon,
} from "ui/icons";

import {
  TEXT_TYPES,
  type TextType,
  getActiveTextType,
  getTextTypeLabel,
  setTextType,
} from "./textTypes";

export interface MoreFormattingMenuProps {
  editor: Editor;
}

/**
 * The phone bar's less used formatting, in one menu so the bar keeps to a
 * single row: text type, strikethrough, numbered lists and their indent,
 * quotes and horizontal lines.
 */
export function MoreFormattingMenu(props: MoreFormattingMenuProps) {
  const { editor } = props;
  const { t } = useTranslation();

  // Where focus goes as the menu closes: the note once something is chosen,
  // so the caret (and the keyboard) comes back; otherwise the button.
  const button = useRef<HTMLButtonElement>(null);
  const finalFocus = useRef<HTMLElement | null>(null);
  const run = (command: () => void) => {
    finalFocus.current = editor.view.dom;
    command();
  };

  // Read on each render: the bar re-renders on every transaction.
  return (
    <Menu
      onOpenChange={(open) => {
        if (open) finalFocus.current = button.current;
      }}
    >
      <ToolbarMenuButton
        ref={button}
        label={t("note.editor-toolbar.more-formatting", "More formatting")}
        icon={<DotsThreeIcon weight="bold" />}
      />
      <MenuContent side="bottom" finalFocus={finalFocus}>
        <MenuGroup label={t("notes.text-type.label", "Text type")}>
          <MenuRadioGroup
            value={getActiveTextType(editor)}
            onValueChange={(value) =>
              run(() => setTextType(editor, value as TextType))
            }
          >
            {TEXT_TYPES.map((type) => (
              <MenuRadioItem key={type} value={type} closeOnClick>
                {getTextTypeLabel(t, type)}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
        <MenuSeparator />
        <MenuCheckboxItem
          icon={<TextStrikethroughIcon />}
          checked={editor.isActive("strike")}
          closeOnClick
          onCheckedChange={() =>
            run(() => editor.chain().focus().toggleStrike().run())
          }
        >
          {t("note.editor-toolbar.strikethrough", "Strikethrough")}
        </MenuCheckboxItem>
        <MenuCheckboxItem
          icon={<ListNumbersIcon />}
          checked={editor.isActive("orderedList")}
          closeOnClick
          onCheckedChange={() =>
            run(() => editor.chain().focus().toggleOrderedList().run())
          }
        >
          {t("note.editor-toolbar.numbered-list", "Numbered List")}
        </MenuCheckboxItem>
        {/* A phone keyboard has no Tab, which does this elsewhere. */}
        <MenuItem
          icon={<TextOutdentIcon />}
          disabled={!editor.can().liftListItem("listItem")}
          onClick={() =>
            run(() => editor.chain().focus().liftListItem("listItem").run())
          }
        >
          {t("note.editor-toolbar.outdent", "Outdent")}
        </MenuItem>
        <MenuItem
          icon={<TextIndentIcon />}
          disabled={!editor.can().sinkListItem("listItem")}
          onClick={() =>
            run(() => editor.chain().focus().sinkListItem("listItem").run())
          }
        >
          {t("note.editor-toolbar.indent", "Indent")}
        </MenuItem>
        <MenuCheckboxItem
          icon={<QuotesIcon />}
          checked={editor.isActive("blockquote")}
          closeOnClick
          onCheckedChange={() =>
            run(() => editor.chain().focus().toggleBlockquote().run())
          }
        >
          {t("note.editor-toolbar.quote", "Quote")}
        </MenuCheckboxItem>
        <MenuItem
          icon={<MinusIcon />}
          onClick={() =>
            run(() => editor.chain().focus().setHorizontalRule().run())
          }
        >
          {t("note.editor-toolbar.horizontal-line", "Horizontal Line")}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
