import { RadioCardGroup } from "ui/components/RadioCard";

import { WORLD_FIELD_KINDS, type WorldFieldKind } from "lib/worldFieldRules";

import { WorldFieldTypeCard } from "./WorldFieldTypeCard";

export interface WorldFieldTypePickerProps {
  value: WorldFieldKind;
  label: string;
  disabled: boolean;
  // A reason disables the card; the field cannot become that kind in place.
  getDisabledReason: (kind: WorldFieldKind) => string | undefined;
  onChange: (kind: WorldFieldKind) => void;
  onCreateNew?: (kind: WorldFieldKind) => void;
}

// The field kinds as a radio group of cards, as many to a row as fit.
export function WorldFieldTypePicker(props: WorldFieldTypePickerProps) {
  const { value, label, disabled, getDisabledReason, onChange, onCreateNew } =
    props;
  return (
    <RadioCardGroup<WorldFieldKind>
      aria-label={label}
      value={value}
      disabled={disabled}
      minCardWidth="220px"
      onValueChange={onChange}
    >
      {WORLD_FIELD_KINDS.map((kind) => (
        <WorldFieldTypeCard
          key={kind}
          kind={kind}
          selected={kind === value}
          disabledReason={getDisabledReason(kind)}
          onCreateNew={
            onCreateNew && !disabled ? () => onCreateNew(kind) : undefined
          }
        />
      ))}
    </RadioCardGroup>
  );
}
