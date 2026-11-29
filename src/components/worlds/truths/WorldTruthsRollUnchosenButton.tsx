import { useTranslation } from "react-i18next";

import { DiceFiveIcon } from "ui/icons";
import { ActionToolbarButton } from "ui/layout/ActionToolbar";

import { resolveWorldTruthChoice } from "lib/worldTruths.lib";

import { useWorldTruthActions } from "./useWorldTruthActions";
import { useWorldTruthsSummary } from "./useWorldTruthsSummary";

export interface WorldTruthsRollUnchosenButtonProps {
  worldId: string;
  settingKey: string | null;
}

// Rolls every truth that has no choice yet, and leaves chosen ones alone. An
// item of the truths strip.
export function WorldTruthsRollUnchosenButton(
  props: WorldTruthsRollUnchosenButtonProps,
) {
  const { worldId, settingKey } = props;
  const { t } = useTranslation();
  const { truths, choices } = useWorldTruthsSummary(worldId, settingKey);
  const { rollUnchosen } = useWorldTruthActions(worldId);
  const unchosen = (truths ?? []).filter(
    (truth) => !resolveWorldTruthChoice(truth, choices[truth._id]),
  );
  if (!truths?.length) return null;
  return (
    <ActionToolbarButton
      icon={<DiceFiveIcon />}
      disabled={!unchosen.length}
      onClick={() => rollUnchosen(unchosen)}
    >
      {t("worlds.truths.roll-unchosen", "Roll unchosen truths")}
    </ActionToolbarButton>
  );
}
