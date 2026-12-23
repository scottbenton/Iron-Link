import { ReactNode } from "react";

import { Checkbox } from "ui/components/Checkbox";
import { Box } from "ui/primitives";

/**
 * Where a checkbox's label text starts (the 20px box and its 10px gap), so
 * settings shown under it line up with the label.
 */
export const WORLD_SETTING_INDENT = "30px";

export interface WorldSettingCheckboxProps {
  label: string;
  description?: ReactNode;
  /** Shown after the description, for example why the setting is locked. */
  note?: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  /** Indented under the label, such as an action next to the note. */
  children?: ReactNode;
}

/**
 * One on/off world setting: a checkbox, its label, and its explanation
 * beneath. The label alone names the checkbox; the explanation and any note
 * (such as why it is locked) describe it.
 */
export function WorldSettingCheckbox(props: WorldSettingCheckboxProps) {
  const { label, description, note, checked, disabled, onChange, children } =
    props;
  return (
    <Box>
      <Checkbox
        label={label}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onChange}
        description={
          description || note ? (
            <>
              {description && (
                <Box as="span" display="block">
                  {description}
                </Box>
              )}
              {note && (
                <Box as="span" display="block">
                  {note}
                </Box>
              )}
            </>
          ) : undefined
        }
      />
      {children && (
        <Box paddingInlineStart={WORLD_SETTING_INDENT}>{children}</Box>
      )}
    </Box>
  );
}
