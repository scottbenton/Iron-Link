import { css, cx } from "styled-system/css";

import { fieldIconButtonStyles } from "../../components/Field";
import { Tooltip } from "../../components/Tooltip";
import { DieFace, useDieFace } from "../DieFace";

/**
 * The roll button inside the well: the field's small ghost button, with the
 * gradient ring that marks oracle buttons showing on hover, press and
 * keyboard focus (as on a stat card), so it reads as a roll and not a clear.
 */
const oracleButtonStyles = css({
  position: "relative",
  "&::before": {
    content: '""',
    position: "absolute",
    inset: 0,
    padding: "1.5px",
    borderRadius: "inherit",
    background: "token(gradients.ring)",
    // Only the 1.5px edge shows: the content box is cut out of the fill.
    mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
    maskComposite: "exclude",
    opacity: 0,
    transitionProperty: "opacity",
    transitionDuration: "fast",
    transitionTimingFunction: "linear",
    pointerEvents: "none",
  },
  "&:is(:hover, :focus-visible, :active, [data-pressed]):not(:disabled)::before":
    { opacity: 1 },
});

export interface OracleRollButtonProps {
  /** The button's name and tooltip, such as "Roll Goal". */
  label: string;
  onRoll: () => void;
}

/**
 * A die button for the end of a field's well (TextField's, TextArea's or
 * Combobox's `endAdornment`) that rolls an oracle into the field. Each press
 * turns the die to a new face. OracleTextField is a TextField with one.
 */
export function OracleRollButton(props: OracleRollButtonProps) {
  const { label, onRoll } = props;
  const [die, rollDie] = useDieFace();

  return (
    <Tooltip title={label}>
      <button
        type="button"
        className={cx(fieldIconButtonStyles, oracleButtonStyles)}
        aria-label={label}
        onClick={() => {
          rollDie();
          onRoll();
        }}
      >
        <DieFace {...die} />
      </button>
    </Tooltip>
  );
}
