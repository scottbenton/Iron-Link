import type { Datasworn } from "@datasworn-community/core";
import type { ElementType, Ref } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { Card } from "ui/components/Card";
import { Text } from "ui/components/Text";
import { RulesText } from "ui/game/RulesText";
import { PencilSimpleIcon } from "ui/icons";
import { Box, HStack, Stack } from "ui/primitives";

import {
  type ResolvedWorldTruth,
  getTruthOptionSubTable,
} from "lib/worldTruths.lib";

import { WorldTruthQuestStarter } from "./WorldTruthQuestStarter";
import { withoutTableEmbeds, withoutTableLeadIns } from "./worldTruthLabels";

export interface WorldTruthSummaryCardProps {
  number: number;
  truth: Datasworn.Truth;
  resolved: ResolvedWorldTruth | undefined;
  // Guides only: the written truth's quest starter. A chosen option's comes
  // from the rules.
  questStarter?: string;
  headingId: string;
  headingComponent: ElementType;
  onChange?: () => void;
  changeButtonRef?: Ref<HTMLElement>;
  controlsId?: string;
}

// A truth read as its choice alone, in one self-contained card: the truth's
// name, what was chosen and, for Guides, its quest starter at the foot and a
// Change button that shows every option again.
export function WorldTruthSummaryCard(props: WorldTruthSummaryCardProps) {
  const {
    number,
    truth,
    resolved,
    questStarter,
    headingId,
    headingComponent,
    onChange,
    changeButtonRef,
    controlsId,
  } = props;
  const { t } = useTranslation();
  const subTable =
    resolved?.kind === "option"
      ? getTruthOptionSubTable(resolved.option)
      : undefined;
  const shownQuestStarter = onChange
    ? resolved?.kind === "option"
      ? resolved.option.quest_starter
      : questStarter
    : undefined;

  return (
    <Card
      render={<section aria-labelledby={headingId} />}
      css={{ height: "100%", gridTemplateRows: "auto 1fr auto" }}
    >
      <HStack gap="3" justifyContent="space-between">
        <Text id={headingId} as={headingComponent} variant="h4">
          {t("worlds.truths.numbered-name", "{{number}}. {{name}}", {
            number,
            name: truth.name,
          })}
        </Text>
        {onChange && (
          <Button
            ref={changeButtonRef}
            size="sm"
            startIcon={<PencilSimpleIcon />}
            aria-expanded={false}
            aria-controls={controlsId}
            onClick={onChange}
          >
            {t("worlds.truths.change", "Change")}
          </Button>
        )}
      </HStack>
      <Stack gap="2">
        {resolved?.kind === "option" ? (
          <>
            {resolved.option.summary && (
              <Box fontWeight="semibold">
                <RulesText markdown={resolved.option.summary} size="md" />
              </Box>
            )}
            <RulesText
              markdown={withoutTableEmbeds(
                // With no row chosen, a lead-in to the sub-table leads nowhere.
                subTable && !resolved.subRow
                  ? withoutTableLeadIns(resolved.option.description)
                  : resolved.option.description,
              )}
              size="sm"
            />
            {subTable && resolved.subRow && (
              <Text variant="bodySm">
                <Text as="span" variant="bodySm" weight="semibold">
                  {t("worlds.truths.sub-table-label", "{{name}}:", {
                    name: subTable.name,
                  })}
                </Text>{" "}
                {resolved.subRow.text}
              </Text>
            )}
          </>
        ) : resolved?.kind === "custom" ? (
          <RulesText markdown={resolved.description} size="sm" />
        ) : (
          <Text variant="bodySm" color="muted">
            {t("worlds.truths.not-chosen", "Not chosen yet.")}
          </Text>
        )}
      </Stack>
      {shownQuestStarter && (
        <WorldTruthQuestStarter markdown={shownQuestStarter} />
      )}
    </Card>
  );
}
