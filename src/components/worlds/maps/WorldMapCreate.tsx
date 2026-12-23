import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { useHeadingComponent } from "ui/components/HeadingOffset";
import { Text } from "ui/components/Text";
import { MapTrifoldIcon } from "ui/icons";
import { EmptyState } from "ui/layout/EmptyState";
import { Box, Stack } from "ui/primitives";

import { useWorldMapsStore } from "stores/worldMaps.store";

import { WorldMapGrid } from "lib/worldMap/grid";

import { IWorldEntry } from "services/worldEntries.service";

import { WorldMapGridPicker } from "./WorldMapGridPicker";

export interface WorldMapCreateProps {
  entry: Pick<IWorldEntry, "id" | "worldId" | "name">;
  canEdit: boolean;
  onError: (cause: unknown) => void;
}

// An entry without a map yet. Editors pick its grid and make it; the grid
// can only change later while nothing is painted.
export function WorldMapCreate(props: WorldMapCreateProps) {
  const { entry, canEdit, onError } = props;
  const { t } = useTranslation();
  const headingComponent = useHeadingComponent(2);
  const createMap = useWorldMapsStore((store) => store.createMap);
  const [grid, setGrid] = useState<WorldMapGrid>("hex_pointy");
  const [busy, setBusy] = useState(false);

  if (!canEdit)
    return (
      <EmptyState
        size="sm"
        icon={<MapTrifoldIcon />}
        message={t("worlds.maps.none", "{{name}} has no map yet.", {
          name: entry.name,
        })}
      />
    );

  const title = t("worlds.maps.create-title", "Make a map");
  return (
    <Box
      as="section"
      aria-label={title}
      borderWidth="1px"
      borderStyle="solid"
      borderColor="border.default"
      borderRadius="lg"
      padding={{ base: "4", sm: "5" }}
    >
      <Stack gap="4" alignItems="flex-start">
        <Box>
          <Text variant="h3" as={headingComponent}>
            {title}
          </Text>
          <Text color="muted">
            {t(
              "worlds.maps.create-help",
              "Maps go on forever in every direction. Choose a grid; it can only change while nothing is painted.",
            )}
          </Text>
        </Box>
        <WorldMapGridPicker value={grid} onChange={setGrid} disabled={busy} />
        <Button
          variant="primary"
          startIcon={<MapTrifoldIcon />}
          loading={busy}
          loadingLabel={t("worlds.maps.creating", "Making map")}
          onClick={() => {
            setBusy(true);
            createMap(entry.worldId, entry.id, grid)
              .catch(onError)
              .finally(() => setBusy(false));
          }}
        >
          {t("worlds.maps.create", "Make map")}
        </Button>
      </Stack>
    </Box>
  );
}
