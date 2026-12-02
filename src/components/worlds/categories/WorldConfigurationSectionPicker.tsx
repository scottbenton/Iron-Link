import { useTranslation } from "react-i18next";

import type { WorldNavigation } from "components/worlds/worldNavigation";

import { IconButton } from "ui/components/IconButton";
import { Select, SelectOptions } from "ui/components/Select";
import { ArrowsDownUpIcon, PlusIcon } from "ui/icons";
import { HStack } from "ui/primitives";

import type { IWorldCategory } from "services/worldCategories.service";

const GENERAL = "general";

export interface WorldConfigurationSectionPickerProps {
  categories: IWorldCategory[];
  navigation: WorldNavigation;
  selectedId: string | undefined;
  canEdit: boolean;
  disabled: boolean;
  onAdd: () => void;
  onReorder: () => void;
}

// Narrow settings: a select that moves between General and each category,
// with Reorder and Add beside it for editors.
export function WorldConfigurationSectionPicker(
  props: WorldConfigurationSectionPickerProps,
) {
  const {
    categories,
    navigation,
    selectedId,
    canEdit,
    disabled,
    onAdd,
    onReorder,
  } = props;
  const { t } = useTranslation();
  const addLabel = t("worlds.categories.add", "Add category");
  const reorderLabel = t("worlds.categories.reorder", "Reorder categories");
  const options: SelectOptions = [
    { value: GENERAL, label: t("worlds.settings.general", "General") },
  ];
  if (categories.length) {
    options.push({
      label: t("worlds.categories.title", "Categories"),
      options: categories.map((category) => ({
        value: category.id,
        label: category.name,
      })),
    });
  }
  // A category that is gone (the settings show it is unavailable) leaves
  // the picker empty rather than naming it.
  const value =
    selectedId === undefined
      ? GENERAL
      : categories.some((category) => category.id === selectedId)
        ? selectedId
        : null;
  return (
    <HStack gap="1" alignItems="flex-end" paddingBlockStart="2">
      <Select
        label={t("worlds.settings.section", "Settings section")}
        options={options}
        value={value}
        onValueChange={(next) => {
          if (next === null) return;
          navigation.navigate(
            next === GENERAL
              ? { type: "settings" }
              : { type: "category-settings", categoryId: next },
          );
        }}
        css={{ flex: "1 1 auto", minWidth: 0 }}
      />
      {canEdit && (
        <>
          <IconButton
            label={reorderLabel}
            disabled={disabled || categories.length < 2}
            onClick={onReorder}
          >
            <ArrowsDownUpIcon />
          </IconButton>
          <IconButton label={addLabel} disabled={disabled} onClick={onAdd}>
            <PlusIcon />
          </IconButton>
        </>
      )}
    </HStack>
  );
}
