import { CSSProperties, useId } from "react";
import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { IconButton } from "ui/components/IconButton";
import { ListRowButton } from "ui/components/List";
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

export interface WorldEntryListRowProps {
  entry: IWorldEntry;
  subtitle?: string;
  depth: number;
  // Existing bad data may hold a loop; a branch never repeats its ancestors.
  ancestorIds: string[];
  nested: boolean;
  tree: Record<string, IWorldEntry[]>;
  subtitleOf: (entry: IWorldEntry) => string | undefined;
  category: IWorldCategory;
  guided: boolean;
  navigation: Pick<WorldNavigation, "getLinkProps">;
  onDeleted: () => void;
  onError: (cause: unknown) => void;
}

// One entry in a list: a button that opens or closes the entries inside it
// (or a gap the same width), then a link to the entry with its icon, name and
// subtitle, the Guides-only lock and its menu. Its open branch is a nested
// list under it, each level indented by `--depth`.
export function WorldEntryListRow(props: WorldEntryListRowProps) {
  const {
    entry,
    subtitle,
    depth,
    ancestorIds,
    nested,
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
  const inside = (tree[entry.id] ?? []).filter(
    (child) => !path.includes(child.id),
  );
  const hasChildren = inside.length > 0;
  const { href, ...handlers } = navigation.getLinkProps({
    type: "entry",
    categoryId: category.id,
    entryId: entry.id,
  });

  return (
    <Box as="li" minWidth="0">
      <HStack
        gap="0.5"
        paddingBlock="0.5"
        paddingInlineEnd="0.5"
        paddingInlineStart="calc(token(spacing.0.5) + var(--depth) * token(spacing.6))"
        style={{ "--depth": depth } as CSSProperties}
        borderRadius="md"
        transition="background-color token(durations.fast) linear"
        _hover={{ bg: "overlay.hover" }}
      >
        {hasChildren ? (
          <IconButton
            size="sm"
            label={t("worlds.entries.places-in", "Places in {{name}}", {
              name: entry.name,
            })}
            aria-expanded={open}
            aria-controls={open ? branchId : undefined}
            onClick={() => setExpanded(category.id, entry.id, !open)}
            css={{
              flex: "none",
              "& svg": {
                transitionProperty: "rotate",
                transitionDuration: "fast",
                transitionTimingFunction: "out",
                _reducedMotion: { transitionDuration: "0s" },
              },
              "&[aria-expanded=true] svg": { rotate: "90deg" },
            }}
          >
            <Icon icon={CaretRightIcon} />
          </IconButton>
        ) : (
          nested && (
            <Box
              flex="none"
              width="control.sm"
              _touch={{ width: "control.md" }}
            />
          )
        )}
        <ListRowButton render={<LinkComponent href={href} />} {...handlers}>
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
        {hasMenu && (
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
        )}
      </HStack>
      {hasChildren && open && (
        <Box as="ul" id={branchId} listStyle="none" margin="0" padding="0">
          {inside.map((child) => (
            <WorldEntryListRow
              key={child.id}
              entry={child}
              subtitle={subtitleOf(child)}
              depth={depth + 1}
              ancestorIds={path}
              nested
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
