import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";

export interface UnknownRulesPackagesAlertProps {
  /** Ids of the turned-on packages this client cannot load. */
  packageIds: string[];
}

/**
 * Warns that the game turns on packages this client cannot load, such as
 * one added on a preview branch. Their content is missing here.
 */
export function UnknownRulesPackagesAlert(
  props: UnknownRulesPackagesAlertProps,
) {
  const { packageIds } = props;
  const { t } = useTranslation();

  return (
    <Alert tone="warning">
      {t(
        "game.unknown-packages.warning",
        "This game uses rules packages this version of Iron Link doesn't have: {{packages}}. Their moves, assets and oracles won't show here, and the game keeps them.",
        {
          packages: packageIds.join(", "),
          count: packageIds.length,
          defaultValue_one:
            "This game uses a rules package this version of Iron Link doesn't have: {{packages}}. Its moves, assets and oracles won't show here, and the game keeps it.",
        },
      )}
    </Alert>
  );
}
