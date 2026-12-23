import { useTranslation } from "react-i18next";

import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogDoneButton,
  DialogHeader,
} from "ui/components/Dialog";
import { List } from "ui/components/List";

import type { IWorldCategory } from "services/worldCategories.service";

import { WorldConfigurationSortList } from "./WorldConfigurationSortList";
import { WorldSettingsCategoryItem } from "./WorldSettingsCategoryItem";

export interface WorldCategoryReorderDialogProps {
  categories: IWorldCategory[];
  disabled: boolean;
  onReorder: (ids: string[]) => Promise<void>;
  onClose: () => void;
}

// Narrow settings have no sidebar, so category order is edited here. Each
// drop saves immediately, like the sidebar.
export function WorldCategoryReorderDialog(
  props: WorldCategoryReorderDialogProps,
) {
  const { categories, disabled, onReorder, onClose } = props;
  const { t } = useTranslation();
  return (
    <Dialog open size="xs" onClose={onClose}>
      <DialogHeader
        title={t("worlds.categories.reorder", "Reorder categories")}
      />
      <DialogBody>
        <List inset>
          <WorldConfigurationSortList
            items={categories}
            getLabel={(category) => category.name}
            onReorder={onReorder}
            renderItem={(category) => (
              <WorldSettingsCategoryItem
                key={category.id}
                category={category}
                selected={false}
                sortable
                disabled={disabled}
              />
            )}
          />
        </List>
      </DialogBody>
      <DialogActions>
        <DialogDoneButton label={t("common.done", "Done")} />
      </DialogActions>
    </Dialog>
  );
}
