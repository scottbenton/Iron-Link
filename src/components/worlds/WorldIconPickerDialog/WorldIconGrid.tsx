import { KeyboardEvent, useId } from "react";
import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { Progress } from "ui/components/Progress";
import { Text } from "ui/components/Text";
import { Box, Grid, Stack } from "ui/primitives";

import { IconColors } from "types/Icon.type";

import type { CategoryIconSet } from "../categories/categoryIcons";
import type { IconPickerSection } from "../categories/iconPickerOrder";
import { WorldIconGridButton } from "./WorldIconGridButton";
import { getGridNeighbourIndex } from "./iconGridNavigation";
import { getSectionLabel } from "./iconPickerLabels";

export interface WorldIconGridProps {
  icons: CategoryIconSet | undefined;
  error: boolean;
  // The sections to draw now, already cut to the rendering batch.
  sections: IconPickerSection[];
  matchCount: number;
  selectedKey: string | null;
  color: IconColors;
  onSelect: (key: string) => void;
  // Called near the bottom of the scroller, to draw the next batch.
  onNearEnd: () => void;
}

const NAVIGATION_KEYS = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
]);

// The scrolling grid of icons, in named sections: one radio group with one
// Tab stop, the chosen icon or else the first, and arrow keys that choose.
export function WorldIconGrid(props: WorldIconGridProps) {
  const {
    icons,
    error,
    sections,
    matchCount,
    selectedKey,
    color,
    onSelect,
    onNearEnd,
  } = props;
  const { t } = useTranslation();
  const sectionsId = useId();
  const shownKeys = sections.flatMap(({ keys }) => keys);
  const tabStopKey =
    selectedKey && shownKeys.includes(selectedKey) ? selectedKey : shownKeys[0];

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!NAVIGATION_KEYS.has(event.key)) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const radios = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]'),
    );
    const index = radios.indexOf(event.target as HTMLElement);
    if (index < 0) return;
    event.preventDefault();
    const next = getGridNeighbourIndex(
      radios.map((radio) => radio.getBoundingClientRect()),
      index,
      event.key,
    );
    const target = next === undefined ? undefined : radios[next];
    if (!target?.dataset.value) return;
    target.focus();
    onSelect(target.dataset.value);
  };
  return (
    <Box
      height="min(360px, 50dvh)"
      overflowY="auto"
      borderWidth="1px"
      borderStyle="solid"
      borderColor="border.default"
      borderRadius="md"
      padding="1"
      onScroll={(event) => {
        const target = event.currentTarget;
        if (target.scrollTop + target.clientHeight > target.scrollHeight - 160)
          onNearEnd();
      }}
    >
      {error ? (
        <Alert tone="danger">
          {t(
            "worlds.categories.icons-error",
            "Could not load icons. Please reload and try again.",
          )}
        </Alert>
      ) : !icons ? (
        <Box padding="2">
          <Progress
            value={null}
            label={t("worlds.categories.icons-loading", "Loading icons")}
          />
        </Box>
      ) : matchCount === 0 ? (
        <Text color="muted" css={{ padding: "2" }}>
          {t("worlds.categories.no-icons", "No matching icons.")}
        </Text>
      ) : (
        <Stack
          gap="2"
          role="radiogroup"
          aria-label={t("worlds.categories.icon-grid", "Icons")}
          onKeyDown={handleKeyDown}
        >
          {sections.map(({ id, keys }) => {
            const labelId = `${sectionsId}-${id}`;
            return (
              <div key={id} role="group" aria-labelledby={labelId}>
                <Text
                  as="div"
                  id={labelId}
                  variant="label"
                  color="muted"
                  css={{ padding: "1" }}
                >
                  {getSectionLabel(t, id)}
                </Text>
                <Grid
                  gap="0"
                  gridTemplateColumns="repeat(auto-fill, minmax(44px, 1fr))"
                >
                  {keys.map((key) => (
                    <WorldIconGridButton
                      key={key}
                      iconKey={key}
                      icons={icons}
                      color={color}
                      selected={selectedKey === key}
                      tabStop={tabStopKey === key}
                      onSelect={onSelect}
                    />
                  ))}
                </Grid>
              </div>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
