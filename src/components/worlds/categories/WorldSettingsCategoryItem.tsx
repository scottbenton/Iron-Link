import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";
import type { WorldLinkProps } from "components/worlds/worldNavigation";

import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from "ui/components/List";
import { SortableHandle, useSortableItem } from "ui/components/Sortable";
import { FolderIcon } from "ui/icons";
import { Box } from "ui/primitives";

import { IWorldCategory } from "services/worldCategories.service";

import { WorldCategoryIcon } from "./WorldCategoryIcon";

export interface WorldSettingsCategoryItemProps {
  category: IWorldCategory;
  selected: boolean;
  sortable: boolean;
  disabled: boolean;
  linkProps?: WorldLinkProps;
}

// A settings sidebar entry. The handle, shown only to editors, is the only
// part that drags or opens the Move menu, so the row itself stays a link.
export function WorldSettingsCategoryItem(
  props: WorldSettingsCategoryItemProps,
) {
  const { category, selected, sortable, disabled, linkProps } = props;
  const { t } = useTranslation();
  const item = useSortableItem({
    id: category.id,
    disabled: !sortable || disabled,
  });
  const dragLabel = t("worlds.categories.reorder-named", "Reorder {{name}}", {
    name: category.name,
  });
  const content = (
    <>
      <ListItemIcon>
        {category.icon?.key ? (
          <WorldCategoryIcon icon={category.icon} size="small" />
        ) : (
          <FolderIcon />
        )}
      </ListItemIcon>
      <ListItemText
        primary={
          <Box as="span" overflowWrap="anywhere">
            {category.name}
          </Box>
        }
      />
    </>
  );
  let row = content;
  if (linkProps) {
    const { href, ...handlers } = linkProps;
    row = (
      <ListItemButton
        render={<LinkComponent href={href} />}
        {...handlers}
        selected={selected}
        aria-current={selected ? "page" : undefined}
      >
        {content}
      </ListItemButton>
    );
  }
  return (
    <ListItem
      ref={item.setNodeRef}
      style={item.style}
      startAction={
        sortable && (
          <SortableHandle item={item} label={dragLabel} disabled={disabled} />
        )
      }
    >
      {/* Lifts the row off the list while it is dragged. */}
      {item.isDragging && (
        <Box
          as="span"
          aria-hidden
          position="absolute"
          inset="0"
          zIndex="-1"
          bg="bg.surface"
          boxShadow="popover"
          borderRadius="inherit"
        />
      )}
      {row}
    </ListItem>
  );
}
