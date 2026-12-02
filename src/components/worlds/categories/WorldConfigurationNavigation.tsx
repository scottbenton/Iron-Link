import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { WorldNavigation } from "components/worlds/worldNavigation";

import { Text } from "ui/components/Text";
import { Box } from "ui/primitives";

import { useWorldCategoriesStore } from "stores/worldCategories.store";

import type { IWorldCategory } from "services/worldCategories.service";

import { WorldCategoryReorderDialog } from "./WorldCategoryReorderDialog";
import { WorldConfigurationSectionPicker } from "./WorldConfigurationSectionPicker";
import { WorldConfigurationSidebar } from "./WorldConfigurationSidebar";

export interface WorldConfigurationNavigationProps {
  categories: IWorldCategory[];
  navigation: WorldNavigation;
  canEdit: boolean;
  disabled: boolean;
  /** A section picker plus a reorder dialog, in place of the sidebar. */
  narrow: boolean;
  onAdd: () => void;
  onReorder: (ids: string[]) => Promise<void>;
}

// Wide views get a sidebar list (with drag reordering); narrow ones get a
// section picker plus a reorder dialog.
export function WorldConfigurationNavigation(
  props: WorldConfigurationNavigationProps,
) {
  const {
    categories,
    navigation,
    canEdit,
    disabled,
    narrow,
    onAdd,
    onReorder,
  } = props;
  const { t } = useTranslation();
  const customized = useWorldCategoriesStore(
    (store) => store.configurationCustomized,
  );
  const selectedId =
    navigation.view.type === "category-settings"
      ? navigation.view.categoryId
      : undefined;
  const [reordering, setReordering] = useState(false);
  return (
    <Box
      as="nav"
      aria-label={t("worlds.settings.navigation", "World settings navigation")}
      width={narrow ? "100%" : "260px"}
      flexShrink="0"
      position={narrow ? "static" : "sticky"}
      top="0"
    >
      {narrow ? (
        <WorldConfigurationSectionPicker
          categories={categories}
          navigation={navigation}
          selectedId={selectedId}
          canEdit={canEdit}
          disabled={disabled}
          onAdd={onAdd}
          onReorder={() => setReordering(true)}
        />
      ) : (
        <WorldConfigurationSidebar
          categories={categories}
          navigation={navigation}
          selectedId={selectedId}
          canEdit={canEdit}
          disabled={disabled}
          onAdd={onAdd}
          onReorder={onReorder}
        />
      )}
      <Text
        variant="caption"
        color="muted"
        as="p"
        css={{ paddingInline: "2", paddingBlockStart: "2" }}
      >
        {customized
          ? t(
              "worlds.categories.customized-summary",
              "This world has a custom configuration. Shared default updates do not affect it.",
            )
          : t(
              "worlds.categories.shared-defaults-summary",
              "Shared defaults receive updates. Your first configuration change creates an independent copy.",
            )}
      </Text>
      {reordering && (
        <WorldCategoryReorderDialog
          categories={categories}
          disabled={disabled}
          onReorder={onReorder}
          onClose={() => setReordering(false)}
        />
      )}
    </Box>
  );
}
