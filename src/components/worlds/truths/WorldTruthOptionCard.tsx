import type { Datasworn } from "@datasworn-community/core";
import { useTranslation } from "react-i18next";

import { Card, CardActionArea } from "ui/components/Card";
import { IconButton } from "ui/components/IconButton";
import { Radio, RadioGroup } from "ui/components/RadioGroup";
import { Text } from "ui/components/Text";
import { RulesText } from "ui/game/RulesText";
import { CheckCircleIcon, DiceFiveIcon, Icon } from "ui/icons";
import { Box, HStack, Stack } from "ui/primitives";

import { getTruthOptionSubTable } from "lib/worldTruths.lib";

import { WorldTruthQuestStarter } from "./WorldTruthQuestStarter";
import { formatTruthRange, withoutTableEmbeds } from "./worldTruthLabels";

export interface WorldTruthOptionCardProps {
  option: Datasworn.TruthOption;
  selected: boolean;
  selectedSubOptionId?: string | null;
  // Guides choose options and sub-table rows and see quest starters.
  canEdit: boolean;
  onSelect?: () => void;
  onSelectSubOption?: (subOptionId: string) => void;
  onRollSubOption?: () => void;
}

// One option of a truth: its d100 range, summary and description, a
// Starforged sub-table, and for Guides the quest starter. Choosing is the
// card's action area, an `aria-pressed` button whose target covers the whole
// card. The sub-table and quest starter can't sit inside a button, so until
// the option is chosen they sit under that target and a click anywhere
// chooses; once chosen they are raised above it, and the radios take clicks.
export function WorldTruthOptionCard(props: WorldTruthOptionCardProps) {
  const {
    option,
    selected,
    selectedSubOptionId,
    canEdit,
    onSelect,
    onSelectSubOption,
    onRollSubOption,
  } = props;
  const { t } = useTranslation();
  const subTable = getTruthOptionSubTable(option);
  const range = formatTruthRange(option.roll);
  const raised = selected ? "relative" : undefined;

  const body = (
    <Stack gap="2">
      {/* As tall as the Chosen mark, so choosing never moves the text. */}
      <HStack gap="2" minHeight="6">
        <Text variant="label" color="muted" css={{ flexGrow: 1 }}>
          {range}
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
      {option.summary && (
        <Box fontWeight="semibold">
          <RulesText markdown={option.summary} size="md" />
        </Box>
      )}
      <RulesText
        markdown={withoutTableEmbeds(option.description)}
        size="sm"
        disableLinks={canEdit && !selected}
      />
    </Stack>
  );

  const rollLabel = subTable
    ? t("worlds.truths.roll-named", "Roll {{name}}", { name: subTable.name })
    : "";

  return (
    // The quest starter's row takes the height a card stretched to its
    // row's tallest has spare, and the inlay sits at its bottom.
    <Card
      selected={selected}
      css={{
        height: "100%",
        gridTemplateRows: !canEdit
          ? undefined
          : subTable
            ? "auto auto 1fr"
            : "auto 1fr",
      }}
    >
      {canEdit && onSelect ? (
        <CardActionArea
          aria-pressed={selected}
          onClick={selected ? undefined : onSelect}
        >
          {body}
        </CardActionArea>
      ) : (
        body
      )}
      {subTable && (
        <Box position={raised}>
          {canEdit ? (
            <Stack gap="1">
              <HStack gap="2" justifyContent="space-between">
                <Text variant="bodySm" weight="semibold" as="span">
                  {subTable.name}
                </Text>
                <IconButton
                  label={rollLabel}
                  size="sm"
                  disabled={!selected}
                  onClick={onRollSubOption}
                >
                  <DiceFiveIcon />
                </IconButton>
              </HStack>
              <RadioGroup
                aria-label={subTable.name}
                size="sm"
                value={selected ? (selectedSubOptionId ?? "") : ""}
                onValueChange={(value) => onSelectSubOption?.(value)}
              >
                {subTable.rows.map((row) => (
                  <Radio
                    key={row._id}
                    value={row._id}
                    disabled={!selected}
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
          ) : (
            selectedSubOptionId && (
              <Text variant="bodySm">
                <Text as="span" variant="bodySm" weight="semibold">
                  {t("worlds.truths.sub-table-label", "{{name}}:", {
                    name: subTable.name,
                  })}
                </Text>{" "}
                {
                  subTable.rows.find((row) => row._id === selectedSubOptionId)
                    ?.text
                }
              </Text>
            )
          )}
        </Box>
      )}
      {canEdit && (
        <Box position={raised} alignSelf="end">
          <WorldTruthQuestStarter
            markdown={option.quest_starter}
            disableLinks={!selected}
          />
        </Box>
      )}
    </Card>
  );
}
