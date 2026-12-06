import { Alert } from "@mui/material";
import { useTranslation } from "react-i18next";

import { useGameUnknownRulesPackages } from "stores/game.store";

import { getUnknownRulesPackageIds } from "data/rulesPackageRegistry";

/**
 * Warns that the game turns on packages this client cannot load, such as
 * one added on a preview branch. Their content is missing here.
 */
export function UnknownRulesPackagesAlert() {
  const { t } = useTranslation();
  const unknownPackageIds = getUnknownRulesPackageIds(
    useGameUnknownRulesPackages(),
  );

  if (unknownPackageIds.length === 0) {
    return null;
  }

  return (
    <Alert severity="warning" square>
      {t(
        "game.unknown-packages.warning",
        "This game uses rules packages this version of Iron Link doesn't have: {{packages}}. Their moves, assets and oracles won't show here, and the game keeps them.",
        {
          packages: unknownPackageIds.join(", "),
          count: unknownPackageIds.length,
          defaultValue_one:
            "This game uses a rules package this version of Iron Link doesn't have: {{packages}}. Its moves, assets and oracles won't show here, and the game keeps it.",
        },
      )}
    </Alert>
  );
}
