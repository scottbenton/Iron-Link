import type { Datasworn } from "@datasworn-community/core";
import { useTranslation } from "react-i18next";

import { ChoiceCard } from "ui/components/ChoiceCard";
import { IconButton } from "ui/components/IconButton";
import { Radio, RadioGroup } from "ui/components/RadioGroup";
import { Text } from "ui/components/Text";
import { RulesText } from "ui/game/RulesText";
import { DiceFiveIcon } from "ui/icons";
import { Box, HStack, Stack } from "ui/primitives";

import { getTruthOptionSubTable } from "lib/worldTruths.lib";

import { WorldTruthQuestStarter } from "./WorldTruthQuestStarter";
import { formatTruthRange, withoutTableEmbeds } from "./worldTruthLabels";

export interface WorldTruthOptionCardProps {
  option: Datasworn.TruthOption;
  selected: boolean;
  selectedSubOptionId?: string | null;
  onSelect: () => void;
  onSelectSubOption: (subOptionId: string) => void;
  onRollSubOption: () => void;
}

// One option of a truth, for a Guide choosing it: its d100 range, summary and
// description in the card's pressed button, under it a Starforged sub-table,
// and the quest starter at the bottom. The sub-table is a radio group of its
// own, which is why the card is a ChoiceCard rather than a RadioCard. Picking
// or rolling a sub-table row, or clicking anywhere else on the card, chooses
// its option too. Rules links in the button
// read as plain text; they work on the chosen truth's summary.
export function WorldTruthOptionCard(props: WorldTruthOptionCardProps) {
  const {
    option,
    selected,
    selectedSubOptionId,
    onSelect,
    onSelectSubOption,
    onRollSubOption,
  } = props;
  const { t } = useTranslation();
  const subTable = getTruthOptionSubTable(option);

  const controls = subTable && (
    <Stack gap="1">
      <HStack gap="2" justifyContent="space-between">
        <Text variant="bodySm" weight="semibold" as="span">
          {subTable.name}
        </Text>
        <IconButton
          label={t("worlds.truths.roll-named", "Roll {{name}}", {
            name: subTable.name,
          })}
          size="sm"
          onClick={onRollSubOption}
        >
          <DiceFiveIcon />
        </IconButton>
      </HStack>
      <RadioGroup
        aria-label={subTable.name}
        size="sm"
        value={selected ? (selectedSubOptionId ?? "") : ""}
        onValueChange={(value) => onSelectSubOption(value)}
      >
        {subTable.rows.map((row) => (
          <Radio
            key={row._id}
            value={row._id}
            label={
              <>
                <Text as="span" variant="bodySm" color="muted">
                  {formatTruthRange(row.roll)}
                </Text>{" "}
                {row.text}
              </>
            }
          />
        ))}
      </RadioGroup>
    </Stack>
  );

  return (
    // Stretched to its row's tallest, the quest starter sits at the bottom;
    // the sub-table stays with the description.
    <ChoiceCard
      title={formatTruthRange(option.roll)}
      description={
        <Stack gap="2">
          {option.summary && (
            <Box fontWeight="semibold">
              <RulesText markdown={option.summary} size="md" disableLinks />
            </Box>
          )}
          <RulesText
            markdown={withoutTableEmbeds(option.description)}
            size="sm"
            color="inherit"
            disableLinks
          />
        </Stack>
      }
      pressed={selected}
      onClick={selected ? undefined : onSelect}
      controls={controls}
      footer={<WorldTruthQuestStarter markdown={option.quest_starter} />}
    />
  );
}
