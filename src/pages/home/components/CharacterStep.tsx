import { useTranslation } from "react-i18next";

import { Card } from "ui/components/Card";
import { Text } from "ui/components/Text";
import { CharacterPortrait } from "ui/game/CharacterPortrait";
import { ConditionMeter } from "ui/game/ConditionMeter";
import { RollCard } from "ui/game/RollCard";
import { StatGrid } from "ui/game/StatCard";
import { Flex, HStack, Stack } from "ui/primitives";

import { SampleMeterKey, SampleSheet } from "./sample/useSampleSheet";

const meterKeys: SampleMeterKey[] = ["health", "spirit", "supply"];

/**
 * The top of the sample character's sheet: the name, the stats and the
 * condition meters. Choosing a stat or a meter rolls it, and the roll
 * shows under the sheet. The roll is announced when it is made, so the
 * card under the sheet is not a live region.
 */
export function CharacterStep(props: { sheet: SampleSheet }) {
  const { sheet } = props;
  const { t } = useTranslation();
  return (
    <Stack gap="3" minWidth="0">
      <Card>
        <Stack gap="4" minWidth="0">
          <HStack gap="3" minWidth="0">
            <CharacterPortrait
              name={sheet.name}
              size="lg"
              shape="rounded"
              decorative
            />
            <Stack gap="0.5" minWidth="0">
              <Text variant="h3" as="p">
                {sheet.name}
              </Text>
              <Text variant="caption" color="muted">
                {t(
                  "home.demo.character-caption",
                  "A sample Ironsworn character",
                )}
              </Text>
            </Stack>
          </HStack>
          <StatGrid
            stats={sheet.stats}
            label={t("home.demo.stats-label", "{{name}}'s stats", {
              name: sheet.name,
            })}
            onRoll={(stat) => sheet.rollStat(stat.key, stat.name, stat.value)}
          />
          {/*
            Each meter at its own width, wrapping when the column is
            narrow, as on the character sheet.
          */}
          <Flex wrap="wrap" gap="2">
            {meterKeys.map((key) => (
              <ConditionMeter
                key={key}
                label={sheet.meterLabels[key]}
                value={sheet.meters[key]}
                max={5}
                warnAtMin
                onChange={(value) => sheet.setMeter(key, value)}
                onRoll={() =>
                  sheet.rollStat(key, sheet.meterLabels[key], sheet.meters[key])
                }
              />
            ))}
          </Flex>
        </Stack>
      </Card>
      <RollCard roll={sheet.latestRoll} />
    </Stack>
  );
}
