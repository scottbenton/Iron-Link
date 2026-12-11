import { useTranslation } from "react-i18next";

import type { WorldView } from "components/worlds/worldNavigation";

import { useDocumentTitle } from "hooks/useDocumentTitle";

import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useSavedWorldEntryName } from "stores/worldEntries.store";

/**
 * Names the browser tab for a world destination: "Grim Reach | Ironlands",
 * "Factions | Ironlands", "World Settings | Ironlands". While an entry's or
 * category's name loads, the world's name alone; while the world loads, the
 * app's name.
 */
export function useWorldPageTitle(
  view: WorldView,
  worldName: string | undefined,
) {
  useDocumentTitle(useWorldPageTitleText(view, worldName));
}

function useWorldPageTitleText(
  view: WorldView,
  worldName: string | undefined,
): string | undefined {
  const { t } = useTranslation();
  const categoryId = "categoryId" in view ? view.categoryId : undefined;
  const categoryName = useWorldCategoriesStore((store) =>
    categoryId ? store.categories[categoryId]?.name : undefined,
  );
  const entryName = useSavedWorldEntryName(
    view.type === "entry" ? view.entryId : "",
  );

  if (!worldName) return undefined;
  const world = worldName;
  switch (view.type) {
    case "world":
      return world;
    case "truths":
      return t("worlds.page-title.truths", "Truths | {{world}}", { world });
    case "settings":
      return t("worlds.page-title.settings", "World Settings | {{world}}", {
        world,
      });
    case "category":
      return categoryName
        ? t("worlds.page-title.category", "{{category}} | {{world}}", {
            category: categoryName,
            world,
          })
        : world;
    case "category-settings":
      return categoryName
        ? t(
            "worlds.page-title.category-settings",
            "{{category}} Settings | {{world}}",
            { category: categoryName, world },
          )
        : world;
    case "entry":
      if (!entryName) return world;
      if (view.section === "places") {
        return t(
          "worlds.page-title.entry-places",
          "{{entry}} Places | {{world}}",
          {
            entry: entryName,
            world,
          },
        );
      }
      if (view.section === "map") {
        return t("worlds.page-title.entry-map", "{{entry}} Map | {{world}}", {
          entry: entryName,
          world,
        });
      }
      return t("worlds.page-title.entry", "{{entry}} | {{world}}", {
        entry: entryName,
        world,
      });
  }
}
