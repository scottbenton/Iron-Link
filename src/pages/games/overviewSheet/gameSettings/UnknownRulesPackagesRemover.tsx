import { Alert, Box, Button, Typography } from "@mui/material";
import { RefObject, useRef } from "react";
import { useTranslation } from "react-i18next";

import { useSetAnnouncement } from "stores/appState.store";

import { UnknownRulesPackages } from "data/rulesPackageRegistry";

export interface UnknownRulesPackageRef {
  rulesetId: string;
  expansionId?: string;
}

export interface UnknownRulesPackagesRemoverProps {
  unknownPackages: UnknownRulesPackages;
  onRemove: (rulesPackage: UnknownRulesPackageRef) => void;
  /** Takes focus once the last package is removed. */
  fallbackFocusRef: RefObject<HTMLElement | null>;
}

/**
 * Lists the packages a game uses that this client can't load. Saving keeps
 * them, since they may exist elsewhere; removing one is how a package that
 * was deleted gets off the game.
 */
export function UnknownRulesPackagesRemover(
  props: UnknownRulesPackagesRemoverProps,
) {
  const { unknownPackages, onRemove, fallbackFocusRef } = props;
  const { t } = useTranslation();
  const announce = useSetAnnouncement();
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const rows: (UnknownRulesPackageRef & { id: string })[] = [
    ...unknownPackages.rulesetIds.map((rulesetId) => ({
      id: rulesetId,
      rulesetId,
    })),
    ...unknownPackages.expansions.map(({ rulesetId, expansionId }) => ({
      id: expansionId,
      rulesetId,
      expansionId,
    })),
  ];

  if (rows.length === 0) {
    return null;
  }

  const handleRemove = (index: number) => {
    const { id, ...rulesPackage } = rows[index];
    onRemove(rulesPackage);
    announce(
      t(
        "game.unknown-packages.removed",
        "Removed {{package}}. Save to apply.",
        { package: id },
      ),
    );

    // The row disappears, so focus moves to the row taking its place.
    const nextIndex = index < rows.length - 1 ? index + 1 : index - 1;
    const next = nextIndex >= 0 ? buttonRefs.current[nextIndex] : null;
    (next ?? fallbackFocusRef.current)?.focus();
  };

  return (
    <Alert severity="warning" sx={{ mb: 2 }}>
      {t(
        "game.unknown-packages.dialog",
        "This game also uses rules packages this version of Iron Link doesn't have. Saving keeps them, so remove any that no longer exist.",
        {
          count: rows.length,
          defaultValue_one:
            "This game also uses a rules package this version of Iron Link doesn't have. Saving keeps it, so remove it if it no longer exists.",
        },
      )}
      <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, mt: 1 }}>
        {rows.map((row, index) => (
          <Box
            component="li"
            key={`${row.rulesetId}/${row.expansionId ?? ""}`}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            <Typography variant="body2" component="span">
              {row.id}
            </Typography>
            <Button
              ref={(element) => {
                buttonRefs.current[index] = element;
              }}
              size="small"
              color="inherit"
              onClick={() => handleRemove(index)}
              aria-label={t(
                "game.unknown-packages.remove-label",
                "Remove {{package}}",
                { package: row.id },
              )}
            >
              {t("game.unknown-packages.remove", "Remove")}
            </Button>
          </Box>
        ))}
      </Box>
    </Alert>
  );
}
