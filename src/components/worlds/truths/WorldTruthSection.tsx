import type { Datasworn } from "@datasworn-community/core";
import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { useHeadingComponent } from "ui/components/HeadingOffset";
import { Text } from "ui/components/Text";
import { RulesText } from "ui/game/RulesText";
import { CheckIcon, DiceFiveIcon, PencilSimpleIcon } from "ui/icons";
import { Box, Grid, HStack } from "ui/primitives";

import {
  type WorldTruthChoice,
  resolveWorldTruthChoice,
} from "lib/worldTruths.lib";

import { WorldCustomTruthCard } from "./WorldCustomTruthCard";
import { WorldCustomTruthDialog } from "./WorldCustomTruthDialog";
import { WorldTruthOptionCard } from "./WorldTruthOptionCard";
import { WorldTruthSummaryCard } from "./WorldTruthSummaryCard";
import type { useWorldTruthActions } from "./useWorldTruthActions";

export interface WorldTruthSectionProps {
  number: number;
  truth: Datasworn.Truth;
  choice: WorldTruthChoice | undefined;
  questStarter: string | undefined;
  canEdit: boolean;
  actions: ReturnType<typeof useWorldTruthActions>;
}

// One truth. Players, and Guides once it is chosen, read it as a summary card
// in the truths grid; a Guide choosing it sees every option across the whole
// row, as many to a row as fit, each card as tall as its row. Writing their
// own truth is an action beside Roll, and a written truth, once chosen, is
// the last card in the options' grid.
export function WorldTruthSection(props: WorldTruthSectionProps) {
  const { number, truth, choice, questStarter, canEdit, actions } = props;
  const { t } = useTranslation();
  const headingId = useId();
  const Heading = useHeadingComponent(2);
  const optionsId = useId();
  const [writing, setWriting] = useState(false);
  const resolved = resolveWorldTruthChoice(truth, choice);
  // A chosen truth opens as its summary, and stays open after a choice until
  // Done, so a sub-table row can still be picked.
  const [showOptions, setShowOptions] = useState(!resolved);
  const expanded = canEdit && (!resolved || showOptions);
  // Change and Done are different buttons in different places, so the one
  // that appears takes focus from the one that went.
  const changeRef = useRef<HTMLElement>(null);
  const doneRef = useRef<HTMLElement>(null);
  const moveFocus = useRef(false);
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (expanded ? doneRef : changeRef).current?.focus();
  }, [expanded]);
  const toggle = (show: boolean) => {
    moveFocus.current = true;
    setShowOptions(show);
  };
  // Sundered Isles asks each truth's question in its summary.
  const question = (truth as { summary?: string }).summary;

  const dialog = writing && (
    <WorldCustomTruthDialog
      truthName={truth.name}
      initialDescription={
        resolved?.kind === "custom" ? resolved.description : ""
      }
      initialQuestStarter={
        resolved?.kind === "custom" ? (questStarter ?? "") : ""
      }
      onClose={() => setWriting(false)}
      onSave={(description, quest) =>
        actions.writeOwn(truth._id, description, quest)
      }
    />
  );

  if (!expanded)
    return (
      <WorldTruthSummaryCard
        number={number}
        truth={truth}
        resolved={resolved}
        questStarter={questStarter}
        headingId={headingId}
        headingComponent={Heading}
        onChange={canEdit ? () => toggle(true) : undefined}
        changeButtonRef={changeRef}
        controlsId={optionsId}
      />
    );

  const heading = t("worlds.truths.numbered-name", "{{number}}. {{name}}", {
    number,
    name: truth.name,
  });

  return (
    <Box
      as="section"
      aria-labelledby={headingId}
      gridColumn="1 / -1"
      display="grid"
      gap="3"
    >
      <HStack gap="2" flexWrap="wrap">
        <Text
          id={headingId}
          as={Heading}
          variant="h3"
          css={{ flexGrow: 1, marginEnd: "auto" }}
        >
          {heading}
        </Text>
        <Button
          startIcon={<DiceFiveIcon />}
          onClick={() => actions.roll(truth)}
          aria-label={t("worlds.truths.roll-named", "Roll {{name}}", {
            name: truth.name,
          })}
        >
          {t("worlds.truths.roll", "Roll")}
        </Button>
        {resolved?.kind !== "custom" && (
          <Button
            startIcon={<PencilSimpleIcon />}
            onClick={() => setWriting(true)}
          >
            {t("worlds.truths.write", "Write your own truth")}
          </Button>
        )}
        {resolved && (
          <Button
            ref={doneRef}
            startIcon={<CheckIcon />}
            aria-expanded
            aria-controls={optionsId}
            onClick={() => toggle(false)}
          >
            {t("worlds.truths.done", "Done")}
          </Button>
        )}
      </HStack>
      {question && (
        <Box fontWeight="semibold">
          <RulesText markdown={question} size="md" />
        </Box>
      )}
      {truth.your_character && (
        <Box color="fg.muted">
          <RulesText
            markdown={truth.your_character}
            size="sm"
            color="inherit"
          />
        </Box>
      )}
      <Grid
        id={optionsId}
        gap="3"
        gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 280px), 1fr))"
      >
        {truth.options.map((option) => {
          const selected =
            resolved?.kind === "option" && resolved.option._id === option._id;
          return (
            <WorldTruthOptionCard
              key={option._id}
              option={option}
              selected={selected}
              selectedSubOptionId={selected ? choice?.subOptionId : null}
              onSelect={() => actions.choose(truth._id, option._id, null)}
              onSelectSubOption={(subOptionId) =>
                actions.choose(truth._id, option._id, subOptionId)
              }
              onRollSubOption={() => actions.rollSubOption(truth, option)}
            />
          );
        })}
        {resolved?.kind === "custom" && (
          <WorldCustomTruthCard
            description={resolved.description}
            questStarter={questStarter}
            onEdit={() => setWriting(true)}
          />
        )}
      </Grid>
      {dialog}
    </Box>
  );
}
