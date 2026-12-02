import { useTranslation } from "react-i18next";

import { ToggleGroup, ToggleGroupItem } from "ui/components/ToggleGroup";
import { ListBulletsIcon, SquaresFourIcon } from "ui/icons";

import {
  WorldEntryLayout,
  useWorldEntryLayout,
  useWorldEntryLayoutStore,
} from "stores/worldEntryLayout.store";

import { IWorldCategory } from "services/worldCategories.service";

export interface WorldEntryLayoutToggleProps {
  category: Pick<IWorldCategory, "id" | "supportsHierarchy">;
}

// Chooses whether a category's entries show as a grid of cards or as a list,
// which is a tree in categories that nest. Remembered per category on this
// device; an entry's Places follow its category's choice.
export function WorldEntryLayoutToggle(props: WorldEntryLayoutToggleProps) {
  const { category } = props;
  const { t } = useTranslation();
  const layout = useWorldEntryLayout(category);
  const setLayout = useWorldEntryLayoutStore((state) => state.setLayout);

  return (
    // Ghost, so it sits in the action strip at its buttons' height.
    <ToggleGroup<WorldEntryLayout>
      variant="ghost"
      value={layout}
      aria-label={t("worlds.categories.layout", "Layout")}
      onValueChange={(next) => next && setLayout(category.id, next)}
      css={{ flexShrink: 0 }}
    >
      <ToggleGroupItem
        value="grid"
        label={t("worlds.categories.layout-grid", "Grid view")}
      >
        <SquaresFourIcon />
      </ToggleGroupItem>
      <ToggleGroupItem
        value="list"
        label={t("worlds.categories.layout-list", "List view")}
      >
        <ListBulletsIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
