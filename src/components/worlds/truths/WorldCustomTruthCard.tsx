import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { Card } from "ui/components/Card";
import { Text } from "ui/components/Text";
import { RulesText } from "ui/game/RulesText";
import { CheckCircleIcon, Icon, PencilSimpleIcon } from "ui/icons";
import { Box, Flex, HStack } from "ui/primitives";

import { WorldTruthQuestStarter } from "./WorldTruthQuestStarter";

export interface WorldCustomTruthCardProps {
  selected: boolean;
  description?: string;
  questStarter?: string;
  onWrite: () => void;
}

// The last card of a Guide's truth: Write your own truth, or the written
// truth itself once chosen.
export function WorldCustomTruthCard(props: WorldCustomTruthCardProps) {
  const { selected, description, questStarter, onWrite } = props;
  const { t } = useTranslation();
  return (
    <Card
      selected={selected}
      css={{ height: "100%", gridTemplateRows: "auto 1fr" }}
    >
      <HStack gap="2" alignItems="flex-start">
        <Text variant="label" color="muted" css={{ flexGrow: 1 }}>
          {t("worlds.truths.your-own", "Your own truth")}
        </Text>
        {selected && (
          <Icon
            icon={CheckCircleIcon}
            weight="fill"
            size="lg"
            color="accent"
            label={t("worlds.truths.chosen", "Chosen")}
          />
        )}
      </HStack>
      {selected && description !== undefined ? (
        <Flex direction="column" gap="3">
          <RulesText markdown={description} size="sm" />
          {questStarter && <WorldTruthQuestStarter markdown={questStarter} />}
          <Box>
            <Button startIcon={<PencilSimpleIcon />} onClick={onWrite}>
              {t("common.edit", "Edit")}
            </Button>
          </Box>
        </Flex>
      ) : (
        <Flex align="center" justify="center" py="4">
          <Button onClick={onWrite}>
            {t("worlds.truths.write", "Write your own truth")}
          </Button>
        </Flex>
      )}
    </Card>
  );
}
