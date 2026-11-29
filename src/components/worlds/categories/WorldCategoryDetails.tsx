import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { WorldSettingsSection } from "components/worlds/WorldSettingsSection";

import { Alert } from "ui/components/Alert";
import { Select } from "ui/components/Select";
import { TextField } from "ui/components/TextField";
import { HStack, Stack } from "ui/primitives";

import { useDebouncedSync } from "hooks/useDebouncedSync";

import { useWorldCategoriesStore } from "stores/worldCategories.store";

import type { IWorldCategory } from "services/worldCategories.service";
import type { IWorldFieldDefinition } from "services/worldFieldDefinitions.service";

import { WorldCategoryCapabilities } from "./WorldCategoryCapabilities";
import { WorldCategoryIconPicker } from "./WorldCategoryIconPicker";
import {
  fieldChoiceLabel,
  getEditorErrorMessage,
} from "./categoryEditor.utils";

type CategoryChanges = Partial<Omit<IWorldCategory, "id" | "worldId">>;

// Category details save as they change, like the world name. Toggles show
// their new value right away and fall back if the save fails.
export interface WorldCategoryDetailsProps {
  category: IWorldCategory;
  fields: IWorldFieldDefinition[];
  readOnly: boolean;
  disabled: boolean;
}

export function WorldCategoryDetails(props: WorldCategoryDetailsProps) {
  const { category, fields, readOnly, disabled } = props;
  const { t } = useTranslation();
  const updateCategory = useWorldCategoriesStore(
    (store) => store.updateCategory,
  );
  const getCategoryCounts = useWorldCategoriesStore(
    (store) => store.getCategoryCounts,
  );
  const [pending, setPending] = useState<CategoryChanges>({});
  const [error, setError] = useState<string>();
  const [nestedEntryCount, setNestedEntryCount] = useState(0);
  useEffect(() => {
    setPending({});
  }, [category]);
  const current = { ...category, ...pending };
  const inactive = readOnly || disabled;

  // Only editors can count, and only turning nesting off needs the count. The
  // database still refuses the change if entries are nested after this loads.
  const countNested = !readOnly && category.supportsHierarchy;
  useEffect(() => {
    setNestedEntryCount(0);
    if (!countNested) return;
    let active = true;
    getCategoryCounts(category.id)
      .then((counts) => {
        if (active) setNestedEntryCount(counts.nestedEntryCount);
      })
      // The repository already reports the failure; the switch stays usable.
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [category.id, countNested, getCategoryCounts]);

  const save = useCallback(
    (changes: CategoryChanges) => {
      setError(undefined);
      setPending((previous) => ({ ...previous, ...changes }));
      updateCategory(category.id, changes).catch((cause) => {
        setPending((previous) => {
          const next = { ...previous };
          (Object.keys(changes) as (keyof CategoryChanges)[]).forEach(
            (key) => delete next[key],
          );
          return next;
        });
        setError(getEditorErrorMessage(cause));
      });
    },
    [category.id, updateCategory],
  );
  const persistName = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (trimmed && trimmed !== category.name) save({ name: trimmed });
    },
    [category.name, save],
  );
  const [name, setName] = useDebouncedSync(
    inactive ? undefined : persistName,
    category.name,
    800,
  );

  return (
    <WorldSettingsSection title={t("worlds.categories.details", "Details")}>
      <Stack gap="6">
        {error && (
          <Alert role="alert" tone="danger" onClose={() => setError(undefined)}>
            {error}
          </Alert>
        )}
        <HStack alignItems="flex-start" gap="4">
          <WorldCategoryIconPicker
            value={current.icon}
            category={current}
            disabled={inactive}
            onChange={(icon) =>
              save({ icon: icon ?? { key: null, color: null } })
            }
          />
          <TextField
            required
            label={t("worlds.categories.name", "Category name")}
            value={name}
            disabled={inactive}
            invalid={!inactive && !name.trim()}
            description={
              inactive
                ? undefined
                : t(
                    "worlds.categories.name-help",
                    "Changes save automatically.",
                  )
            }
            onValueChange={setName}
            css={{ flex: "1 1 auto" }}
          />
        </HStack>
        <Select
          label={t("worlds.categories.subtitle", "Entry subtitle field")}
          description={t(
            "worlds.categories.subtitle-help",
            "Shown under each entry's name in lists.",
          )}
          options={[
            { value: "", label: t("common.none", "None") },
            ...fields.map((field) => ({
              value: field.id,
              label: fieldChoiceLabel(field, fields, t),
            })),
          ]}
          value={
            fields.some(
              (field) => field.id === current.subtitleFieldDefinitionId,
            )
              ? (current.subtitleFieldDefinitionId ?? "")
              : ""
          }
          disabled={inactive}
          onValueChange={(value) =>
            save({ subtitleFieldDefinitionId: value || null })
          }
        />
        <WorldCategoryCapabilities
          value={current}
          disabled={inactive}
          nestedEntryCount={nestedEntryCount}
          onChange={save}
        />
      </Stack>
    </WorldSettingsSection>
  );
}
