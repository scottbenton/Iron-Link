import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { OracleTree } from "components/datasworn/OracleTree";

import { Alert } from "ui/components/Alert";
import { Button } from "ui/components/Button";
import { Progress } from "ui/components/Progress";
import { Text } from "ui/components/Text";
import { VisuallyHidden } from "ui/components/VisuallyHidden";
import { Box } from "ui/primitives";

import { useWorldOracles } from "hooks/useWorldOracles";

import { useWorldReferenceBoundFields } from "./useWorldReferenceBoundFields";
import { useWorldReferenceRules } from "./useWorldReferenceRules";

export interface WorldReferenceSidebarProps {
  worldId: string;
  // The open category, whose fields' oracles are listed first.
  categoryId?: string;
  // The open entry, whose fields' oracles for it are listed instead.
  entryId?: string;
  // On phones Reference is a tab panel, which the tab names on screen: this
  // adds its h2 for screen readers. In a sidebar the panel has its own.
  titled?: boolean;
}

// The Worlds page's Reference: the oracles of the world's effective playset,
// the open category's or entry's fields first, each named for its field. Rolls work as they do in a game,
// without a game log to write to: the result shows in a roll card.
export function WorldReferenceSidebar(props: WorldReferenceSidebarProps) {
  const { worldId, categoryId, entryId, titled } = props;
  const { t } = useTranslation();

  const { catalog, error, retry } = useWorldOracles(worldId);
  const ready = useWorldReferenceRules(catalog);

  const bound = useWorldReferenceBoundFields(worldId, categoryId, entryId);
  const featured = useMemo(
    () =>
      bound.length > 0
        ? {
            title: entryId
              ? t("worlds.reference.bound-to-entry", "Bound to this entry")
              : t(
                  "worlds.reference.bound-to-category",
                  "Bound to this category",
                ),
            items: bound.map(({ fieldId, label, oracleIds }) => ({
              key: fieldId,
              label,
              oracleIds,
            })),
          }
        : undefined,
    [bound, entryId, t],
  );

  return (
    <>
      {titled && (
        <VisuallyHidden>
          <Text as="h2">
            {t("character.reference-sidebar-title", "Reference")}
          </Text>
        </VisuallyHidden>
      )}
      <Box flexGrow="1" minHeight="0" overflow="auto">
        {error && !ready ? (
          <Box padding="4">
            <Alert
              tone="danger"
              action={
                <Button size="sm" variant="outline" onClick={retry}>
                  {t("common.retry", "Retry")}
                </Button>
              }
            >
              {error}
            </Alert>
          </Box>
        ) : ready ? (
          <OracleTree featured={featured} />
        ) : (
          <Progress label={t("worlds.reference.loading", "Loading oracles")} />
        )}
      </Box>
    </>
  );
}
