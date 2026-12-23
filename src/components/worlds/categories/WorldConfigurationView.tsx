import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";
import type { WorldNavigation } from "components/worlds/worldNavigation";

import { Button } from "ui/components/Button";
import { useElementWidth } from "ui/hooks/useElementWidth";
import { EmptyState } from "ui/layout/EmptyState";
import { Box, Flex } from "ui/primitives";

import type { IWorldCategory } from "services/worldCategories.service";
import type { IWorldFieldDefinition } from "services/worldFieldDefinitions.service";

import { WorldCategorySettings } from "./WorldCategorySettings";
import { WorldConfigurationNavigation } from "./WorldConfigurationNavigation";

// Below this width (the Notes column, a phone) settings stack: a section
// picker over the settings, in place of the sidebar beside them.
const NARROW_SETTINGS_WIDTH = 720;

export interface WorldConfigurationViewProps {
  categories: IWorldCategory[];
  navigation: WorldNavigation;
  fields: IWorldFieldDefinition[];
  canEdit: boolean;
  canDelete: boolean;
  configurationReady: boolean;
  busy: boolean;
  generalSettings: ReactNode;
  onAdd: () => void;
  onDelete: (category: IWorldCategory) => void;
  onReorder: (ids: string[]) => Promise<void>;
}

export function WorldConfigurationView(props: WorldConfigurationViewProps) {
  const {
    categories,
    navigation,
    fields,
    canEdit,
    canDelete,
    configurationReady,
    busy,
    generalSettings,
    onAdd,
    onDelete,
    onReorder,
  } = props;
  const { t } = useTranslation();
  // The room this view has, not the window's: the Notes column is narrow on
  // a wide screen. Until it is laid out (width 0 or unmeasured) the view
  // keeps the sidebar.
  const [viewRef, viewWidth] = useElementWidth<HTMLDivElement>();
  const narrow = !!viewWidth && viewWidth < NARROW_SETTINGS_WIDTH;
  const selectedId =
    navigation.view.type === "category-settings"
      ? navigation.view.categoryId
      : undefined;
  const selected = categories.find((category) => category.id === selectedId);
  const { href: backHref, ...backHandlers } = navigation.getLinkProps({
    type: "world",
  });
  return (
    <Flex
      ref={viewRef}
      flexDirection={narrow ? "column" : "row"}
      alignItems={narrow ? "stretch" : "flex-start"}
      gap="6"
    >
      <WorldConfigurationNavigation
        categories={categories}
        navigation={navigation}
        canEdit={canEdit}
        disabled={busy || !configurationReady}
        narrow={narrow}
        onAdd={onAdd}
        onReorder={onReorder}
      />
      <Box flex="1" minWidth="0" width="100%">
        {selectedId === undefined ? (
          generalSettings
        ) : !selected ? (
          <EmptyState
            title={t("worlds.category.missing", "Category unavailable")}
            message={t(
              "worlds.categories.not-found",
              "This category is no longer available.",
            )}
            action={
              <Button
                nativeButton={false}
                render={<LinkComponent href={backHref} />}
                {...backHandlers}
              >
                {t("worlds.categories.back-to-world", "Back to world")}
              </Button>
            }
          />
        ) : (
          <WorldCategorySettings
            key={selected.id}
            category={selected}
            fields={fields}
            canEdit={canEdit}
            canDelete={canDelete}
            configurationReady={configurationReady && !busy}
            onDelete={() => onDelete(selected)}
          />
        )}
      </Box>
    </Flex>
  );
}
