import { CSSProperties, useId } from "react";
import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { IconButton } from "ui/components/IconButton";
import { ListRow, ListRowButton } from "ui/components/List";
import { Text } from "ui/components/Text";
import { CaretRightIcon, Icon } from "ui/icons";
import { Box, HStack } from "ui/primitives";

import { useWorldEntryLayoutStore } from "stores/worldEntryLayout.store";

import { IWorldCategory } from "services/worldCategories.service";
import { IWorldEntry } from "services/worldEntries.service";

import { WorldEntryActions } from "../entries/WorldEntryActions";
import { WorldEntryIcon } from "../entries/WorldEntryIcon";
import type { WorldNavigation } from "../worldNavigation";
import { WorldEntryGuidesOnlyIcon } from "./WorldEntryGuidesOnlyIcon";
import { useWorldEntryItemActions } from "./useWorldEntryItemActions";
import { getWorldEntryBranch, hasWorldEntryBranches } from "./worldEntryBranch";

export interface WorldEntryListRowProps {
  entry: IWorldEntry;
  subtitle?: string;
  depth: number;
  // Existing bad data may hold a loop; a branch never repeats its ancestors.
  ancestorIds: string[];
  // Open and close button columns up to this row's level: a level keeps one
  // only where one of its entries holds others.
  gutters: number;
  tree: Record<string, IWorldEntry[]>;
  subtitleOf: (entry: IWorldEntry) => string | undefined;
  category: IWorldCategory;
  guided: boolean;
  navigation: Pick<WorldNavigation, "getLinkProps">;
  onDeleted: () => void;
  onError: (cause: unknown) => void;
}

// One entry in a list: a link to the entry that fills the whole line, with
// its icon, name, subtitle and the Guides-only lock, and over it a button that
// opens or closes the entries inside it and the entry's menu. Its open branch
// is a nested list under it, each level indented by a step and by the open
// and close button columns of the levels above it.
export function WorldEntryListRow(props: WorldEntryListRowProps) {
  const {
    entry,
    subtitle,
    depth,
    ancestorIds,
    gutters,
    tree,
    subtitleOf,
    category,
    guided,
    navigation,
    onDeleted,
    onError,
  } = props;
  const { t } = useTranslation();
  const branchId = useId();
  const { canShare, canMove, canDelete, hasMenu, guidesOnly } =
    useWorldEntryItemActions(entry, category, guided);
  const open = useWorldEntryLayoutStore(
    (state) => !!state.expanded[category.id]?.includes(entry.id),
  );
  const setExpanded = useWorldEntryLayoutStore((state) => state.setExpanded);
  const path = [...ancestorIds, entry.id];
  const inside = getWorldEntryBranch(tree, entry.id, path);
  const hasChildren = inside.length > 0;
  const childGutters =
    gutters + (hasWorldEntryBranches(tree, inside, path) ? 1 : 0);
  const { href, ...handlers } = navigation.getLinkProps({
    type: "entry",
    categoryId: category.id,
    entryId: entry.id,
  });

  return (
    <Box
      as="li"
      minWidth="0"
      data-gutter={gutters > 0 ? "" : undefined}
      style={
        { "--tree-depth": depth, "--tree-gutters": gutters } as CSSProperties
      }
      // The open and close button lies over the start of the link, in its
      // level's column; the link keeps that column and the indent clear, so
      // its hover and press area is the whole line.
      css={{
        "--tree-toggle": "{sizes.control.sm}",
        "--tree-indent":
          "calc(token(spacing.1) + var(--tree-depth) * token(spacing.6))",
        _touch: { "--tree-toggle": "{sizes.control.md}" },
        "&[data-gutter] > [data-row-line] > [data-tree-link]": {
          paddingInlineStart:
            "calc(var(--tree-indent) + var(--tree-gutters) * var(--tree-toggle) + token(spacing.1))",
        },
        "& > [data-row-line] > [data-tree-toggle]": {
          zIndex: 1,
          justifySelf: "start",
          marginInlineStart:
            "calc(var(--tree-indent) + (var(--tree-gutters) - 1) * var(--tree-toggle))",
          "& svg": {
            transitionProperty: "rotate",
            transitionDuration: "fast",
            transitionTimingFunction: "out",
            _reducedMotion: { transitionDuration: "0s" },
          },
          "&[aria-expanded=true] svg": { rotate: "90deg" },
        },
      }}
    >
      <ListRow
        action={
          hasMenu && (
            <WorldEntryActions
              entry={entry}
              variant="card"
              categoryName={category.name}
              canShare={canShare}
              canMove={canMove}
              canDelete={canDelete}
              onDeleted={onDeleted}
              onError={onError}
            />
          )
        }
      >
        {hasChildren && (
          <IconButton
            size="sm"
            data-tree-toggle=""
            label={t("worlds.entries.places-in", "Places in {{name}}", {
              name: entry.name,
            })}
            aria-expanded={open}
            aria-controls={open ? branchId : undefined}
            onClick={() => setExpanded(category.id, entry.id, !open)}
          >
            <Icon icon={CaretRightIcon} />
          </IconButton>
        )}
        <ListRowButton
          render={<LinkComponent href={href} />}
          data-tree-link=""
          {...handlers}
        >
          <Box as="span" display="inline-flex" flex="none">
            <WorldEntryIcon entry={entry} size="small" />
          </Box>
          <HStack
            as="span"
            data-row-name=""
            alignItems="baseline"
            columnGap="2"
            flexWrap="wrap"
          >
            <span>{entry.name}</span>
            {subtitle && (
              <Text as="span" variant="bodySm" color="muted">
                {subtitle}
              </Text>
            )}
          </HStack>
          {guidesOnly && <WorldEntryGuidesOnlyIcon />}
        </ListRowButton>
      </ListRow>
      {hasChildren && open && (
        <Box as="ul" id={branchId} listStyle="none" margin="0" padding="0">
          {inside.map((child) => (
            <WorldEntryListRow
              key={child.id}
              entry={child}
              subtitle={subtitleOf(child)}
              depth={depth + 1}
              ancestorIds={path}
              gutters={childGutters}
              tree={tree}
              subtitleOf={subtitleOf}
              category={category}
              guided={guided}
              navigation={navigation}
              onDeleted={onDeleted}
              onError={onError}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
