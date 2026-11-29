import { useTranslation } from "react-i18next";

import { Text } from "ui/components/Text";
import { RulesText } from "ui/game/RulesText";
import { Icon, LockIcon } from "ui/icons";
import { Box, HStack } from "ui/primitives";

export interface WorldTruthQuestStarterProps {
  markdown: string;
  // Inside a card that is itself a button, links can't be followed.
  disableLinks?: boolean;
}

// A truth's quest starter, in an inlay marked Guide only. Only Guides' screens
// render it; players never receive a written one.
export function WorldTruthQuestStarter(props: WorldTruthQuestStarterProps) {
  const { markdown, disableLinks } = props;
  const { t } = useTranslation();
  return (
    <Box
      px="3"
      py="2"
      borderRadius="md"
      bg="bg.muted"
      borderWidth="1px"
      borderStyle="dashed"
      borderColor="border.control"
    >
      <HStack gap="2" justifyContent="space-between" mb="1">
        <Text variant="label" as="p">
          {t("worlds.truths.quest-starter", "Quest starter")}
        </Text>
        <Text
          variant="caption"
          color="muted"
          css={{ display: "inline-flex", alignItems: "center", gap: "1" }}
        >
          <Icon icon={LockIcon} size="sm" />
          {t("worlds.entries.guide-only", "Guide only")}
        </Text>
      </HStack>
      <RulesText markdown={markdown} size="sm" disableLinks={disableLinks} />
    </Box>
  );
}
