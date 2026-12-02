import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";
import type { WorldLinkProps } from "components/worlds/worldNavigation";

import { IconButton } from "ui/components/IconButton";
import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from "ui/components/List";
import { DotsSixVerticalIcon, FolderIcon } from "ui/icons";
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

// A settings sidebar entry. The drag handle only appears for editors and is
// the only draggable part, so the row itself stays a normal link.
export function WorldSettingsCategoryItem(
  props: WorldSettingsCategoryItemProps,
) {
  const { category, selected, sortable, disabled, linkProps } = props;
  const { t } = useTranslation();
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id, disabled: !sortable || disabled });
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
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 1 : undefined,
      }}
      startAction={
        sortable && (
          <IconButton
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            size="sm"
            label={dragLabel}
            disabled={disabled}
            css={{ cursor: "grab", touchAction: "none" }}
          >
            <DotsSixVerticalIcon />
          </IconButton>
        )
      }
    >
      {/* Lifts the row off the list while it is dragged. */}
      {isDragging && (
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
