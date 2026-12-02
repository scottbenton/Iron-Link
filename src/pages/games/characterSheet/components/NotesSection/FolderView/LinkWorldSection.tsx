import { useTranslation } from "react-i18next";

import { Text } from "ui/components/Text";
import { GlobeIcon } from "ui/icons";
import { Box, Grid, HStack, Stack } from "ui/primitives";

import { WorldItem } from "./WorldItem";

// The world section of a Guide's root folder before a world is linked: the
// same "World" heading a linked world falls back to, over the tile that links
// one. GameWorldSection takes its place once a world is linked.
export function LinkWorldSection() {
  const { t } = useTranslation();
  const worldLabel = t("worlds.tab.world", "World");

  return (
    <Stack as="section" gap="2" aria-label={worldLabel}>
      <HStack gap="2" paddingInline="1">
        <Box as="span" display="flex" color="fg.muted" aria-hidden>
          <GlobeIcon />
        </Box>
        <Text variant="label" as="h3">
          {worldLabel}
        </Text>
      </HStack>
      <Grid
        gap="2"
        gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 200px), 1fr))"
      >
        <WorldItem />
      </Grid>
    </Stack>
  );
}
