import { useTranslation } from "react-i18next";

import { Fieldset, FieldsetLegend } from "ui/components/Field";
import { Text } from "ui/components/Text";
import { Stack } from "ui/primitives";

import type { IWorldCategory } from "services/worldCategories.service";

import { WorldSettingCheckbox } from "../WorldSettingCheckbox";

export type CategoryCapabilities = Pick<
  IWorldCategory,
  "supportsHierarchy" | "supportsMap" | "supportsBonds"
>;

export interface WorldCategoryCapabilitiesProps {
  value: CategoryCapabilities;
  disabled?: boolean;
  // Nesting stays on while entries sit inside a parent.
  nestedEntryCount?: number;
  onChange: (changes: Partial<CategoryCapabilities>) => void;
}

export function WorldCategoryCapabilities(
  props: WorldCategoryCapabilitiesProps,
) {
  const { value, disabled, nestedEntryCount = 0, onChange } = props;
  const { t } = useTranslation();
  const options: {
    key: keyof CategoryCapabilities;
    label: string;
    description: string;
    blocker?: string;
  }[] = [
    {
      key: "supportsHierarchy",
      label: t("worlds.categories.hierarchy", "Nesting"),
      description: t(
        "worlds.categories.hierarchy-help",
        "Entries can sit inside other entries, like a settlement on a planet.",
      ),
      blocker:
        value.supportsHierarchy && nestedEntryCount > 0
          ? t(
              "worlds.categories.hierarchy-blocked",
              "Move {{count}} entries out of their parent entries first.",
              { count: nestedEntryCount },
            )
          : undefined,
    },
    {
      key: "supportsMap",
      label: t("worlds.categories.map", "Maps"),
      description: t(
        "worlds.categories.map-help",
        "Entries can hold a map of their own.",
      ),
    },
    {
      key: "supportsBonds",
      label: t("worlds.categories.bonds", "Bonds"),
      description: t(
        "worlds.categories.bonds-help",
        "Characters can form bonds with entries. Turning this off hides existing bonds without removing them.",
      ),
    },
  ];
  return (
    <Fieldset>
      <FieldsetLegend>
        {t("worlds.categories.capabilities", "Entry features")}
      </FieldsetLegend>
      <Text variant="bodySm" color="muted">
        {t(
          "worlds.categories.capabilities-help",
          "Controls which tools entries in this category offer.",
        )}
      </Text>
      <Stack gap="2" paddingBlockStart="2">
        {options.map((option) => (
          <WorldSettingCheckbox
            key={option.key}
            label={option.label}
            description={option.description}
            note={option.blocker}
            checked={value[option.key]}
            disabled={disabled || !!option.blocker}
            onChange={(checked) => onChange({ [option.key]: checked })}
          />
        ))}
      </Stack>
    </Fieldset>
  );
}
