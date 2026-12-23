import { useMemo, useState } from "react";

import { Chip } from "ui/components/Chip";
import { Combobox } from "ui/components/Combobox";
import { Text } from "ui/components/Text";
import { OracleRollButton } from "ui/game/OracleTextField";
import { Flex } from "ui/primitives";

import { useWorldCategoriesStore } from "stores/worldCategories.store";

import {
  type ResolvedWorldFieldDefinition,
  WORLD_FIELD_VALUE_MAX_LENGTH,
  normalizeWorldFieldOptions,
} from "lib/worldFieldRules";

import type { WorldFieldValue } from "services/worldEntryFieldValues.service";

import { WorldEntryFieldShell } from "./WorldEntryFieldShell";
import { useEmptyFieldText, useRollFieldLabel } from "./worldEntryFieldStrings";
import { getWorldFieldValueList } from "./worldEntryFieldValue";

// Picks from the field's options. An open list also offers values other
// entries already use, fetched each time it opens (quietly, while it already
// has options to show), and accepts typed ones. A
// strict list only offers its options, but keeps showing a stored value that
// is no longer among them.
export function WorldEntryOptionListField(props: {
  field: ResolvedWorldFieldDefinition;
  value: WorldFieldValue | null | undefined;
  canEdit: boolean;
  onSave: (value: WorldFieldValue | null) => void;
  // Rolls the field's oracle; offered only where it has one.
  onRoll?: () => void;
}) {
  const { field, value, canEdit, onSave, onRoll } = props;
  const getFieldOptions = useWorldCategoriesStore(
    (store) => store.getFieldOptions,
  );
  const { multiple, allowOther: open, suggestions } = field.configuration;
  const emptyText = useEmptyFieldText();
  const rollLabel = useRollFieldLabel(field.label);
  const [fetched, setFetched] = useState<string[]>();
  const [loading, setLoading] = useState(false);
  const selected = useMemo(() => getWorldFieldValueList(value), [value]);

  if (!canEdit) {
    return (
      <WorldEntryFieldShell label={field.label}>
        {multiple ? (
          <Flex wrap="wrap" gap="1">
            {selected.map((option) => (
              <Chip key={option} size="sm">
                {option}
              </Chip>
            ))}
          </Flex>
        ) : (
          <Text variant="bodySm" css={{ overflowWrap: "anywhere" }}>
            {selected[0]}
          </Text>
        )}
      </WorldEntryFieldShell>
    );
  }

  const options = [
    ...new Set([...((open && fetched) || suggestions), ...selected]),
  ].map((option) => ({ value: option, label: option }));
  const loadOptions = (opening: boolean) => {
    if (!opening || !open) return;
    setLoading(true);
    getFieldOptions(field.id)
      .then(setFetched)
      // The configured options and typed values still work.
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  const shared = {
    label: field.label,
    description: field.helpText || undefined,
    size: "sm",
    variant: "quiet",
    options,
    freeText: open,
    // A loading row above options already shown would push them down.
    loading: loading && options.length === 0,
    onOpenChange: loadOptions,
    maxLength: WORLD_FIELD_VALUE_MAX_LENGTH,
    endAdornment: onRoll && (
      <OracleRollButton label={rollLabel} onRoll={onRoll} />
    ),
  } as const;

  if (multiple) {
    return (
      <Combobox
        {...shared}
        multiple
        hideSelected
        placeholder={emptyText}
        value={selected}
        onValueChange={(next) => onSave(normalizeWorldFieldOptions(next))}
      />
    );
  }
  return (
    <Combobox
      {...shared}
      placeholder={emptyText}
      value={selected[0] ?? null}
      onValueChange={(next) => onSave(next?.trim() || null)}
    />
  );
}
