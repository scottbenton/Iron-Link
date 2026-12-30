import { css } from "styled-system/css";

import { Checkbox } from "../../components/Checkbox";

const tenBoxStyles = css({ flex: "none" });

export interface LegacyTenBoxProps {
  /** The box's name: "Quests 10 box". */
  label: string;
  checked: boolean;
  /** Without it the box only shows whether it is marked. */
  onChange?: (checked: boolean) => void;
}

/** The box at the end of a legacy track, marked once the track has filled. */
export function LegacyTenBox(props: LegacyTenBoxProps) {
  const { label, checked, onChange } = props;
  return (
    <Checkbox
      className={tenBoxStyles}
      size="sm"
      label="10"
      aria-label={label}
      checked={checked}
      onCheckedChange={onChange}
      readOnly={!onChange}
    />
  );
}
