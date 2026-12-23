import { type FocusEvent, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Combobox } from "ui/components/Combobox";
import { Box } from "ui/primitives";

import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import {
  WORLD_FIELD_VALUE_MAX_LENGTH,
  getWorldFieldKind,
} from "lib/worldFieldRules";

import type { IWorldFieldDefinition } from "services/worldFieldDefinitions.service";

export interface WorldFieldConditionValueInputProps {
  field: IWorldFieldDefinition | undefined;
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

// Picks a value to compare instead of typing it, so a typo can never silently
// break a rule. Text and open lists may still use a value nobody has stored
// yet; strict lists only offer their options, and a linked entry picks one of
// the entries its field can link to.
export function WorldFieldConditionValueInput(
  props: WorldFieldConditionValueInputProps,
) {
  const { field, label, value, disabled, onChange } = props;
  const { t } = useTranslation();
  const kind = field ? getWorldFieldKind(field) : undefined;
  const fieldId = field?.id;
  const targetCategoryId = field?.configuration.targetCategoryId;
  const getFieldOptions = useWorldCategoriesStore(
    (store) => store.getFieldOptions,
  );
  const entries = useWorldEntriesStore((store) =>
    kind === "linkedEntry"
      ? Object.values(store.entryState.entries)
          .filter((entry) => entry.categoryId === targetCategoryId)
          .map((entry) => ({ id: entry.id, name: entry.name }))
          .sort((a, b) => a.name.localeCompare(b.name))
      : [],
  );
  const [loaded, setLoaded] = useState<{
    fieldId: string;
    options: string[];
  }>();
  const listed = kind === "text" || kind === "optionList";
  useEffect(() => {
    if (!listed || !fieldId) return;
    let active = true;
    getFieldOptions(fieldId)
      .then((options) => {
        if (active) setLoaded({ fieldId, options });
      })
      .catch(() => {
        // The value can still be kept or, where allowed, typed.
        if (active) setLoaded({ fieldId, options: [] });
      });
    return () => {
      active = false;
    };
  }, [listed, fieldId, getFieldOptions]);

  const linked = kind === "linkedEntry";
  const loadedOptions =
    loaded && loaded.fieldId === fieldId ? loaded.options : [];
  const options = linked
    ? entries.map((entry) => ({ value: entry.id, label: entry.name }))
    : loadedOptions.map((option) => ({ value: option, label: option }));
  // A value no longer among the options stays visible, so the author can see
  // what to replace.
  if (value && !options.some((option) => option.value === value)) {
    options.push({
      value,
      label: linked
        ? t("worlds.fields.missing-entry", "Unavailable entry")
        : value,
    });
  }
  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? "";

  // The input shows the chosen value's label until the author types, and
  // again whenever the value or its label changes.
  const [query, setQuery] = useState(selectedLabel);
  const [shownLabel, setShownLabel] = useState(selectedLabel);
  if (shownLabel !== selectedLabel) {
    setShownLabel(selectedLabel);
    setQuery(selectedLabel);
  }
  const typeQuery = (next: string) =>
    setQuery(next.slice(0, WORLD_FIELD_VALUE_MAX_LENGTH));

  if (linked) {
    return (
      <Combobox
        // Keyed by field: typed text belongs to one field's values and must
        // not linger when the source changes and its value resets.
        key={fieldId}
        label={label}
        disabled={disabled}
        options={options}
        value={value || null}
        inputValue={query}
        onInputValueChange={typeQuery}
        onValueChange={(next) => onChange(next ?? "")}
      />
    );
  }

  const open = kind === "text" || !!field?.configuration.allowOther;
  // Text typed into an open list is kept on leaving the field, as well as on
  // Enter, so it is never silently dropped.
  const keepTyped = (event: FocusEvent<HTMLElement>) => {
    if (!open || !(event.target instanceof HTMLInputElement)) return;
    if (event.currentTarget.contains(event.relatedTarget)) return;
    const typed = query.trim();
    if (typed !== value) onChange(typed);
  };
  return (
    <Box onBlur={keepTyped}>
      <Combobox
        key={fieldId}
        label={label}
        disabled={disabled}
        freeText={open}
        loading={listed && loaded?.fieldId !== fieldId}
        options={options}
        value={value || null}
        inputValue={query}
        onInputValueChange={typeQuery}
        onValueChange={(next) => onChange(next?.trim() ?? "")}
      />
    </Box>
  );
}
