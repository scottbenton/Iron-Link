import type { ReactNode } from "react";

import { Box } from "ui/primitives";

import {
  WORLD_SETTING_INDENT,
  WorldSettingCheckbox,
} from "../WorldSettingCheckbox";

export interface WorldFieldOverrideToggleProps {
  label: string;
  checked: boolean;
  disabled: boolean;
  onToggle: (checked: boolean) => void;
  children: ReactNode;
}

/** A rule's override: a checkbox, and its setting indented under it while on. */
export function WorldFieldOverrideToggle(props: WorldFieldOverrideToggleProps) {
  const { label, checked, disabled, onToggle, children } = props;
  return (
    <Box>
      <WorldSettingCheckbox
        label={label}
        checked={checked}
        disabled={disabled}
        onChange={onToggle}
      />
      {checked && (
        <Box paddingInlineStart={WORLD_SETTING_INDENT} paddingBlockStart="2">
          {children}
        </Box>
      )}
    </Box>
  );
}
