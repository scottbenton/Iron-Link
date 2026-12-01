import PublicIcon from "@mui/icons-material/Public";
import { Box, Typography } from "@mui/material";
import { useId } from "react";
import { useTranslation } from "react-i18next";

import { GridLayout } from "components/Layout";

import { WorldItem } from "./WorldItem";

// The world section of a Guide's root folder before a world is linked: the
// same "World" heading a linked world falls back to, over the tile that links
// one. GameWorldSection takes its place once a world is linked.
export function LinkWorldSection() {
  const { t } = useTranslation();
  const headingId = useId();

  return (
    <Box component="section" aria-labelledby={headingId} sx={{ mb: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 1 }}>
        <PublicIcon fontSize="small" color="action" />
        <Typography
          component="h3"
          variant="overline"
          id={headingId}
          sx={{ fontSize: "0.875rem" }}
        >
          {t("worlds.tab.world", "World")}
        </Typography>
      </Box>
      <GridLayout
        sx={{ mb: 1 }}
        gap={1}
        items={["world"]}
        minWidth={200}
        renderItem={() => <WorldItem key="world" />}
      />
    </Box>
  );
}
