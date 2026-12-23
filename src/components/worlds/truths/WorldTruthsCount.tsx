import { useTranslation } from "react-i18next";

import { Text } from "ui/components/Text";

import { useWorldTruthsSummary } from "./useWorldTruthsSummary";

export interface WorldTruthsCountProps {
  worldId: string;
  settingKey: string | null;
}

// How many of the setting's truths are chosen, for the truths strip.
export function WorldTruthsCount(props: WorldTruthsCountProps) {
  const { worldId, settingKey } = props;
  const { t } = useTranslation();
  const { chosen, total, loading } = useWorldTruthsSummary(worldId, settingKey);
  if (loading || !total) return null;
  return (
    <Text variant="bodySm" color="muted" css={{ paddingInline: "2" }}>
      {t("worlds.truths.chosen-count", "{{chosen}} of {{total}} chosen", {
        chosen,
        total,
      })}
    </Text>
  );
}
