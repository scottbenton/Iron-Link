import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";
import type { WorldNavigation } from "components/worlds/worldNavigation";

import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
} from "ui/components/List";
import { Surface } from "ui/components/Surface";
import { GearIcon, PlusIcon } from "ui/icons";

import type { IWorldCategory } from "services/worldCategories.service";

import { WorldConfigurationSortList } from "./WorldConfigurationSortList";
import { WorldSettingsCategoryItem } from "./WorldSettingsCategoryItem";

export interface WorldConfigurationSidebarProps {
  categories: IWorldCategory[];
  navigation: WorldNavigation;
  selectedId: string | undefined;
  canEdit: boolean;
  disabled: boolean;
  onAdd: () => void;
  onReorder: (ids: string[]) => Promise<void>;
}

// Wide settings: General, then the categories in order, which editors drag
// to reorder, then Add category.
export function WorldConfigurationSidebar(
  props: WorldConfigurationSidebarProps,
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
  const { href: generalHref, ...generalHandlers } = navigation.getLinkProps({
    type: "settings",
  });
  const generalSelected = selectedId === undefined;
  return (
    <Surface tone="canvas" radius="lg">
      <List inset>
        <ListItem>
          <ListItemButton
            render={<LinkComponent href={generalHref} />}
            {...generalHandlers}
            selected={generalSelected}
            aria-current={generalSelected ? "page" : undefined}
          >
            <ListItemIcon>
              <GearIcon />
            </ListItemIcon>
            <ListItemText primary={t("worlds.settings.general", "General")} />
          </ListItemButton>
        </ListItem>
        <ListSubheader divided>
          {t("worlds.categories.title", "Categories")}
        </ListSubheader>
        <WorldConfigurationSortList
          items={categories}
          getLabel={(category) => category.name}
          onReorder={onReorder}
          renderItem={(category) => (
            <WorldSettingsCategoryItem
              key={category.id}
              category={category}
              selected={category.id === selectedId}
              sortable={canEdit}
              disabled={disabled}
              linkProps={navigation.getLinkProps({
                type: "category-settings",
                categoryId: category.id,
              })}
            />
          )}
        />
        {canEdit && (
          <ListItem>
            <ListItemButton disabled={disabled} onClick={onAdd}>
              <ListItemIcon>
                <PlusIcon />
              </ListItemIcon>
              <ListItemText
                primary={t("worlds.categories.add", "Add category")}
              />
            </ListItemButton>
          </ListItem>
        )}
      </List>
    </Surface>
  );
}
