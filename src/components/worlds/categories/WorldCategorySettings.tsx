import { useTranslation } from "react-i18next";

import { WorldSettingsSection } from "components/worlds/WorldSettingsSection";

import { Button } from "ui/components/Button";
import { TrashIcon } from "ui/icons";
import { Stack } from "ui/primitives";

import type { IWorldCategory } from "services/worldCategories.service";
import type { IWorldFieldDefinition } from "services/worldFieldDefinitions.service";

import { WorldCategoryDetails } from "./WorldCategoryDetails";
import { WorldCategoryFields } from "./WorldCategoryFields";

export interface WorldCategorySettingsProps {
  category: IWorldCategory;
  fields: IWorldFieldDefinition[];
  canEdit: boolean;
  canDelete: boolean;
  configurationReady: boolean;
  onDelete: () => void;
}

export function WorldCategorySettings(props: WorldCategorySettingsProps) {
  const { category, fields, canEdit, canDelete, configurationReady, onDelete } =
    props;
  const { t } = useTranslation();
  return (
    <Stack gap="8">
      <WorldCategoryDetails
        category={category}
        fields={fields}
        readOnly={!canEdit}
        disabled={!configurationReady}
      />
      <WorldCategoryFields
        category={category}
        fields={fields}
        canEdit={canEdit}
        canDelete={canDelete}
        configurationReady={configurationReady}
      />
      {canDelete && (
        <WorldSettingsSection
          danger
          title={t("worlds.settings.danger-zone", "Danger zone")}
          description={t(
            "worlds.categories.delete-help",
            "Only empty categories can be deleted. Deleting a category also deletes its fields.",
          )}
        >
          <Button
            variant="danger"
            startIcon={<TrashIcon />}
            disabled={!configurationReady}
            onClick={onDelete}
            aria-label={t("worlds.categories.delete-named", "Delete {{name}}", {
              name: category.name,
            })}
            css={{ alignSelf: "flex-start" }}
          >
            {t("worlds.categories.delete", "Delete category")}
          </Button>
        </WorldSettingsSection>
      )}
    </Stack>
  );
}
