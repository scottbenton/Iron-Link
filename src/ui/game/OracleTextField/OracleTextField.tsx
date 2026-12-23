import { forwardRef } from "react";
import { useTranslation } from "react-i18next";

import { useAnnounce } from "../../components/Announcer";
import { TextField, TextFieldProps } from "../../components/TextField";
import { useControllableState } from "../../hooks/useControllableState";
import { OracleRollButton } from "./OracleRollButton";
import { getOracleTextFieldStrings } from "./oracleTextFieldStrings";

export interface OracleTextFieldProps extends TextFieldProps {
  /**
   * Rolls the oracle and returns its result, which replaces the text. Return
   * nothing to leave the field as it is. The library never rolls itself:
   * the app passes its own roller (`useRollOracle`).
   */
  onRoll: () => string | undefined;
  /**
   * The oracle's name, such as "Settlement Name". It names the button
   * ("Roll Settlement Name") and its tooltip.
   */
  oracleName: string;
  /** The button's name and tooltip. Defaults to `Roll {oracleName}`. */
  rollLabel?: string;
  /**
   * What a screen reader hears after a roll. Defaults to "Updated {label}
   * to {result}". Pass a function returning `false` to stay silent.
   */
  rollAnnouncement?: (result: string) => string | false;
}

/**
 * A text field with a dice button that rolls an oracle into it, for names
 * and other values an oracle can suggest (a character's or settlement's
 * name, a world entry's fields). The roll replaces the text, keeps focus on
 * the button so it can be rolled again, and is announced. Works at every
 * size and variant, including `size="sm" variant="quiet"` for details
 * panels.
 *
 * ```tsx
 * <OracleTextField
 *   label="Name"
 *   oracleName="Settlement Name"
 *   onRoll={() => rollOracle("starforged/settlement/name")}
 *   value={name}
 *   onValueChange={setName}
 * />
 * ```
 */
export const OracleTextField = forwardRef<
  HTMLInputElement,
  OracleTextFieldProps
>(function OracleTextField(props, ref) {
  const { t } = useTranslation();
  const {
    onRoll,
    oracleName,
    rollLabel = getOracleTextFieldStrings(t).roll(oracleName),
    rollAnnouncement,
    value: valueProp,
    defaultValue = "",
    onValueChange,
    endAdornment,
    label,
    disabled,
    readOnly,
    ...rest
  } = props;

  const announce = useAnnounce();
  const [value, setValue] = useControllableState(
    valueProp,
    defaultValue,
    onValueChange,
  );

  const handleRoll = () => {
    const result = onRoll();
    if (result === undefined) return;
    setValue(result);
    const name = typeof label === "string" ? label : oracleName;
    const spoken = rollAnnouncement
      ? rollAnnouncement(result)
      : getOracleTextFieldStrings(t).updated(name, result);
    if (spoken) announce(spoken);
  };

  const canRoll = !disabled && !readOnly;

  return (
    <TextField
      ref={ref}
      label={label}
      disabled={disabled}
      readOnly={readOnly}
      value={value}
      onValueChange={setValue}
      endAdornment={
        canRoll ? (
          <>
            {endAdornment}
            <OracleRollButton label={rollLabel} onRoll={handleRoll} />
          </>
        ) : (
          endAdornment
        )
      }
      {...rest}
    />
  );
});
