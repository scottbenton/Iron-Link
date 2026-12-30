import { Question } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";

import { CssProp, withCssProp } from "ui/styles/cssProp";

import { css, cx } from "styled-system/css";

import { Checkbox } from "../../components/Checkbox";
import { IconButton } from "../../components/IconButton";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../components/Popover";

/**
 * The box's border and padding are always there, transparent while off, so
 * ticking it changes only colours and nothing beside it moves.
 */
const boxStyles = css({
  display: "inline-flex",
  alignItems: "center",
  flex: "none",
  gap: "1",
  paddingInlineStart: "2",
  paddingInlineEnd: "0.5",
  borderWidth: "2px",
  borderStyle: "solid",
  borderColor: "transparent",
  borderRadius: "md",
  transitionProperty: "background-color, border-color",
  transitionDuration: "fast",
  transitionTimingFunction: "out",
  "&[data-checked]": { borderColor: "accent.fg", background: "accent.soft" },
  _reducedMotion: { transition: "none" },
});

/**
 * The help button is AddsControl's slim one: round and 24px with a mouse,
 * which meets WCAG 2.2's 2.5.8 minimum, and 44px on touch. The selector
 * outranks the IconButton recipe, whatever order Panda writes them in.
 */
const helpStyles = css({
  "[data-practice-toggle] &": {
    width: "24px",
    minWidth: "24px",
    height: "24px",
    minHeight: "24px",
    borderRadius: "full",
    color: "fg.muted",
    _touch: {
      width: "touch",
      minWidth: "touch",
      height: "touch",
      minHeight: "touch",
    },
  },
});

export interface PracticeToggleProps extends CssProp {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** The checkbox's name, "Practice Rolls". */
  label?: string;
  helpTitle?: string;
  helpText?: string;
  /** The help button's name, "About Practice Rolls". */
  helpLabel?: string;
  className?: string;
}

/**
 * The practice setting: while ticked, rolls are practice, shown only to the
 * roller and never saved. Its help is a popover, which works on touch where
 * a tooltip does not. The outline while on is the reminder that rolls aren't
 * being saved, and practice roll cards share it.
 */
export function PracticeToggle(props: PracticeToggleProps) {
  const { t } = useTranslation();
  const {
    checked,
    onCheckedChange,
    label = t("ui.common.practice-rolls", "Practice Rolls"),
    helpTitle = t("ui.common.practice-rolls", "Practice Rolls"),
    helpText = t(
      "ui.common.practice-rolls-help",
      "While this is on, your rolls are not saved to the Game Log and are shown only to you.",
    ),
    helpLabel = t("ui.practice-toggle.help", "About {{label}}", {
      label: helpTitle,
    }),
    className,
  } = withCssProp<PracticeToggleProps>(props);

  return (
    <div
      className={cx(boxStyles, className)}
      data-practice-toggle=""
      data-checked={checked || undefined}
    >
      <Checkbox
        size="sm"
        label={label}
        checked={checked}
        onCheckedChange={onCheckedChange}
      />
      <Popover>
        <PopoverTrigger
          render={
            <IconButton label={helpLabel} size="sm" className={helpStyles}>
              <Question weight="bold" />
            </IconButton>
          }
        />
        <PopoverContent title={helpTitle} description={helpText} />
      </Popover>
    </div>
  );
}
