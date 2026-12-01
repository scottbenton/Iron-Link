import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { ChoiceCard } from "ui/components/ChoiceCard";
import { RulesText } from "ui/game/RulesText";
import { PencilSimpleIcon } from "ui/icons";
import { Box, Stack } from "ui/primitives";

import { WorldTruthQuestStarter } from "./WorldTruthQuestStarter";

export interface WorldCustomTruthCardProps {
  description: string;
  questStarter?: string;
  onEdit: () => void;
}

// A Guide's own written truth, chosen, after the truth's options in their
// grid, and drawn as a chosen option is. Edit and the quest starter sit in
// the footer, where their controls and links work.
export function WorldCustomTruthCard(props: WorldCustomTruthCardProps) {
  const { description, questStarter, onEdit } = props;
  const { t } = useTranslation();
  return (
    <ChoiceCard
      title={t("worlds.truths.your-own", "Your own truth")}
      description={
        <RulesText
          markdown={description}
          size="sm"
          color="inherit"
          disableLinks
        />
      }
      pressed
      footer={
        <Stack gap="3">
          {questStarter && <WorldTruthQuestStarter markdown={questStarter} />}
          <Box>
            <Button startIcon={<PencilSimpleIcon />} onClick={onEdit}>
              {t("common.edit", "Edit")}
            </Button>
          </Box>
        </Stack>
      }
    />
  );
}
