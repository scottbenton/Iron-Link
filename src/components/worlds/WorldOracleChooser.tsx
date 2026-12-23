import { KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { Button } from "ui/components/Button";
import { HStack, Stack } from "ui/primitives";

import type {
  WorldOracleCatalog,
  WorldOracleChoice,
} from "lib/worldOracleCatalog";

import { WorldOracleTreePicker } from "./WorldOracleTreePicker";
import { WorldSettingCheckbox } from "./WorldSettingCheckbox";

export interface WorldOracleChooserProps {
  catalog: WorldOracleCatalog;
  allPackages: boolean;
  onAllPackagesChange: (allPackages: boolean) => void;
  exact: boolean;
  selectedId?: string;
  disabled: boolean;
  onSelect: (choice: WorldOracleChoice) => void;
  onClose: () => void;
}

/**
 * The oracle tree, its package scope and catalog warnings, shown in place
 * under the oracle field. It sits inside the field editor's dialog, so
 * Escape here closes only the chooser.
 */
export function WorldOracleChooser(props: WorldOracleChooserProps) {
  const {
    catalog,
    allPackages,
    onAllPackagesChange,
    exact,
    selectedId,
    disabled,
    onSelect,
    onClose,
  } = props;
  const { t } = useTranslation();
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    event.preventDefault();
    onClose();
  };
  return (
    <Stack
      gap="3"
      padding="3"
      borderWidth="1px"
      borderStyle="solid"
      borderColor="border.default"
      borderRadius="lg"
      bg="bg.muted"
      onKeyDown={onKeyDown}
    >
      <WorldOracleTreePicker
        catalog={catalog}
        allPackages={allPackages}
        exact={exact}
        selectedId={selectedId}
        disabled={disabled}
        onSelect={onSelect}
      />
      <WorldSettingCheckbox
        label={t(
          "worlds.fields.all-packages",
          "Include all packages, not just this world's rules",
        )}
        checked={allPackages}
        onChange={onAllPackagesChange}
      />
      {!!catalog.missingPackageIds.length && (
        <Alert tone="warning">
          {t(
            "worlds.fields.missing-packages",
            "Unavailable packages: {{packages}}",
            { packages: catalog.missingPackageIds.join(", ") },
          )}
        </Alert>
      )}
      {Object.entries(catalog.collisions).map(([id, candidates]) => (
        <Alert key={id} tone="warning">
          {t(
            "worlds.fields.replacement-collision",
            "Multiple oracles replace {{id}}. The deterministic choice is {{choice}}.",
            {
              id:
                catalog.choices.find((choice) => choice.id === id)?.label ?? id,
              choice:
                catalog.choices.find((choice) => choice.id === candidates[0])
                  ?.label ?? candidates[0],
            },
          )}
        </Alert>
      ))}
      <HStack justifyContent="flex-end">
        <Button variant="ghost" size="sm" onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
      </HStack>
    </Stack>
  );
}
