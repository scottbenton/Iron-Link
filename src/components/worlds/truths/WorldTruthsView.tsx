import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { Progress } from "ui/components/Progress";
import { EmptyState } from "ui/layout/EmptyState";
import { Grid } from "ui/primitives";

import { useWorldTruthQuestStarters } from "stores/worldTruths.store";

import { WorldTruthSection } from "./WorldTruthSection";
import { useWorldTruthActions } from "./useWorldTruthActions";
import { useWorldTruthsSummary } from "./useWorldTruthsSummary";

// The world's truths, one numbered section per truth of its setting. Guides
// choose, roll or write each one; players read only what was chosen.
export interface WorldTruthsViewProps {
  worldId: string;
  settingKey: string | null;
  canEdit: boolean;
}

export function WorldTruthsView(props: WorldTruthsViewProps) {
  const { worldId, settingKey, canEdit } = props;
  const { t } = useTranslation();
  const { truths, choices, loading, error } = useWorldTruthsSummary(
    worldId,
    settingKey,
  );
  const questStarters = useWorldTruthQuestStarters(worldId);
  const actions = useWorldTruthActions(worldId);

  if (error)
    return (
      <Alert tone="danger">
        {t(
          "worlds.truths.load-error",
          "This world's truths could not be loaded.",
        )}
      </Alert>
    );
  if (loading || !truths)
    return <Progress label={t("worlds.truths.loading", "Loading truths")} />;
  if (!truths.length)
    return (
      <EmptyState
        message={t(
          "worlds.truths.none",
          "This world's setting has no truths. Choose a setting in World settings to use its truths.",
        )}
      />
    );

  return (
    // Truth summaries sit side by side, as many to a row as fit at 40
    // characters or more, each as tall as its row.
    <Grid
      gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 40ch), 1fr))"
      gap="4"
      paddingBlockEnd="6"
    >
      {truths.map((truth, index) => (
        <WorldTruthSection
          key={truth._id}
          number={index + 1}
          truth={truth}
          choice={choices[truth._id]}
          questStarter={canEdit ? questStarters[truth._id] : undefined}
          canEdit={canEdit}
          actions={actions}
        />
      ))}
    </Grid>
  );
}
