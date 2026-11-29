import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { Card } from "ui/components/Card";
import { Text } from "ui/components/Text";
import { RulesText } from "ui/game/RulesText";
import { CheckCircleIcon, Icon, PencilSimpleIcon } from "ui/icons";
import { Box, HStack } from "ui/primitives";

import { WorldTruthQuestStarter } from "./WorldTruthQuestStarter";

export interface WorldCustomTruthCardProps {
  description: string;
  questStarter?: string;
  onEdit: () => void;
}

// A Guide's own written truth, chosen, under the truth's options.
export function WorldCustomTruthCard(props: WorldCustomTruthCardProps) {
  const { description, questStarter, onEdit } = props;
  const { t } = useTranslation();
  return (
    <Card selected>
      <HStack gap="2" minHeight="6">
        <Text variant="label" color="muted" css={{ flexGrow: 1 }}>
          {t("worlds.truths.your-own", "Your own truth")}
        </Text>
        <Icon
          icon={CheckCircleIcon}
          weight="fill"
          size="lg"
          color="accent"
          label={t("worlds.truths.chosen", "Chosen")}
        />
      </HStack>
      <RulesText markdown={description} size="sm" />
      {questStarter && <WorldTruthQuestStarter markdown={questStarter} />}
      <Box>
        <Button startIcon={<PencilSimpleIcon />} onClick={onEdit}>
          {t("common.edit", "Edit")}
        </Button>
      </Box>
    </Card>
  );
}
