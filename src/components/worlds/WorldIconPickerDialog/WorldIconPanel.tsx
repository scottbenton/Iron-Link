import { Ref, useDeferredValue, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { SearchField } from "ui/components/SearchField";
import { Stack } from "ui/primitives";

import { IconColors, IconDefinition } from "types/Icon.type";

import { useAnnounceSearchResults } from "hooks/useAnnounceSearchResults";

import { useWorldStore } from "stores/world.store";
import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import {
  CategoryIconSet,
  MATERIAL_CATEGORY_ICON_KEYS,
} from "../categories/categoryIcons";
import {
  IconPickerCategory,
  getIconPickerSections,
  getIconShortlistGroupOrder,
  getWorldIconKeys,
} from "../categories/iconPickerOrder";
import { WorldIconColorPicker } from "./WorldIconColorPicker";
import { WorldIconCredit } from "./WorldIconCredit";
import { WorldIconGrid } from "./WorldIconGrid";
import { WorldIconPreview } from "./WorldIconPreview";

const BATCH_SIZE = 240;

export interface WorldIconPanelProps {
  draft: IconDefinition;
  onDraftChange: (draft: IconDefinition) => void;
  // The icon the picker opened on, which leads the grid.
  initialKey: string | null;
  icons: CategoryIconSet | undefined;
  error: boolean;
  category: IconPickerCategory | null;
  searchRef?: Ref<HTMLInputElement>;
}

// Colour swatches, a filterable scrolling icon grid and a live preview.
export function WorldIconPanel(props: WorldIconPanelProps) {
  const {
    draft,
    onDraftChange,
    initialKey,
    icons,
    error,
    category,
    searchRef,
  } = props;
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const query = useDeferredValue(search.trim().toLowerCase());
  const [limit, setLimit] = useState(BATCH_SIZE);
  const settingKey = useWorldStore((store) => store.world?.settingKey);
  const categories = useWorldCategoriesStore((store) => store.categories);
  const entries = useWorldEntriesStore((store) => store.entryState.entries);
  const worldKeys = useMemo(
    () =>
      getWorldIconKeys([
        ...Object.values(categories).map(({ icon }) => icon?.key),
        ...Object.values(entries).map(({ icon }) => icon?.key),
      ]),
    [categories, entries],
  );
  const groupOrder = useMemo(
    () => getIconShortlistGroupOrder(category, settingKey),
    [category, settingKey],
  );
  const sections = useMemo(
    () =>
      icons
        ? getIconPickerSections({
            allKeys: [...MATERIAL_CATEGORY_ICON_KEYS, ...Object.keys(icons)],
            initialKey,
            groupOrder,
            worldKeys,
            query,
          })
        : [],
    [icons, initialKey, groupOrder, worldKeys, query],
  );
  const matchCount = sections.reduce(
    (total, { keys }) => total + keys.length,
    0,
  );
  useAnnounceSearchResults(
    query,
    matchCount === 0
      ? t("worlds.categories.no-icons", "No matching icons.")
      : t("worlds.categories.icon-results", "{{count}} icons found", {
          count: matchCount,
          defaultValue_one: "1 icon found",
        }),
  );
  // Sections share the rendering batch, in order.
  let remaining = limit;
  const shownSections = sections.flatMap(({ id, keys }) => {
    const shown = keys.slice(0, Math.max(0, remaining));
    remaining -= shown.length;
    return shown.length > 0 ? [{ id, keys: shown }] : [];
  });
  const color = draft.color ?? IconColors.Grey;
  return (
    <Stack gap="4" flexDirection={{ base: "column-reverse", sm: "row" }}>
      <Stack gap="3" flexGrow={1} minWidth={0}>
        <WorldIconColorPicker
          value={color}
          onChange={(next) => onDraftChange({ ...draft, color: next })}
        />
        <SearchField
          ref={searchRef}
          hideLabel={false}
          size="sm"
          label={t("worlds.categories.search-icons", "Search icons")}
          value={search}
          onValueChange={(next) => {
            setSearch(next);
            setLimit(BATCH_SIZE);
          }}
        />
        <WorldIconGrid
          icons={icons}
          error={error}
          sections={shownSections}
          matchCount={matchCount}
          selectedKey={draft.key}
          color={color}
          onSelect={(key) => onDraftChange({ ...draft, key })}
          onNearEnd={() =>
            setLimit((current) => Math.min(current + BATCH_SIZE, matchCount))
          }
        />
        <WorldIconCredit />
      </Stack>
      <WorldIconPreview
        value={draft}
        onRemove={() => onDraftChange({ ...draft, key: null })}
      />
    </Stack>
  );
}
