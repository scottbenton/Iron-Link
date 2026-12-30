import { ArrowsClockwise, Copy, FileText, Flame } from "@phosphor-icons/react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import i18next from "i18next";
import { ReactNode, useState } from "react";
import { fn } from "storybook/test";

import { Grid, HStack, Stack } from "ui/primitives";

import { Button } from "../../../components/Button";
import { Text } from "../../../components/Text";
import { useToast } from "../../../components/Toast";
import { sampleRolls } from "../../../docs/fixtures/rolls";
import { RulesText } from "../../RulesText";
import { RollCard, RollCardProps } from "../RollCard";
import { allRolls, extraRolls, rollsByType } from "../RollCard.fixtures";
import { getRollSummary } from "../getRollSummary";
import { RollData } from "../rollTypes";

const meta = {
  title: "Game/RollCard",
  component: RollCard,
  args: { roll: sampleRolls.faceDangerStrongHit },
  argTypes: {
    roll: {
      control: "select",
      options: Object.keys(allRolls),
      mapping: allRolls,
    },
    variant: {
      control: "inline-radio",
      options: ["default", "compact", "note"],
    },
    diceDetail: {
      control: "inline-radio",
      options: ["dice", "captions"],
    },
  },
} satisfies Meta<typeof RollCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

function Section(props: { title: string; children: ReactNode }) {
  return (
    <Stack gap="3">
      <Text variant="label" as="h2" color="muted">
        {props.title}
      </Text>
      {props.children}
    </Stack>
  );
}

function CardGrid(props: { children: ReactNode }) {
  return (
    <Grid
      gridTemplateColumns="repeat(auto-fill, minmax(300px, 1fr))"
      gap="4"
      alignItems="start"
    >
      {props.children}
    </Grid>
  );
}

function Labelled(props: { label: string; children: ReactNode }) {
  return (
    <Stack gap="1.5">
      <Text variant="caption" color="muted">
        {props.label}
      </Text>
      {props.children}
    </Stack>
  );
}

function EveryType(props: Partial<RollCardProps>) {
  return (
    <Stack gap="8">
      {Object.entries(rollsByType).map(([type, rolls]) => (
        <Section key={type} title={type}>
          <CardGrid>
            {Object.entries(rolls).map(([label, roll]) => (
              <Labelled key={label} label={label}>
                <RollCard roll={roll as RollData} {...props} />
              </Labelled>
            ))}
          </CardGrid>
        </Section>
      ))}
    </Stack>
  );
}

/**
 * Every roll the app logs: action, progress, special track (legacy tracks
 * and Ironsworn bonds), oracle, cursed oracle and clock rolls.
 */
export const EveryRollType: Story = {
  render: () => <EveryType />,
};

/** The same rolls as compact game log cards. */
export const EveryRollTypeCompact: Story = {
  render: () => <EveryType variant="compact" />,
};

/**
 * The outcome is the loudest thing on the card. A match is a critical: the
 * rules call it a "strong hit with a match" (green ring and chip) or a
 * "miss with a match" (red). Both dice show the same number, so a weak hit
 * can never match.
 */
export const OutcomesAndMatches: Story = {
  render: () => (
    <CardGrid>
      <Labelled label="Strong hit with a match">
        <RollCard roll={sampleRolls.faceDangerStrongHit} />
      </Labelled>
      <Labelled label="Weak hit">
        <RollCard roll={sampleRolls.secureAnAdvantageWeakHit} />
      </Labelled>
      <Labelled label="Miss">
        <RollCard roll={sampleRolls.strikeMiss} />
      </Labelled>
      <Labelled label="Miss with a match">
        <RollCard roll={extraRolls.withstandDamageMissMatch} />
      </Labelled>
      <Labelled label="Progress, strong hit with a match">
        <RollCard roll={sampleRolls.takeDecisiveActionProgress} />
      </Labelled>
      <Labelled label="Oracle match (accent ring)">
        <RollCard roll={sampleRolls.askTheOracleLikely} />
      </Labelled>
    </CardGrid>
  ),
};

/**
 * Negative momentum cancels the action die when its absolute value matches
 * the die (momentum -4, a 4 on the die): the die counts as 0. The die is
 * struck out in red and the card says why.
 */
export const NegativeMomentumCancels: Story = {
  render: () => (
    <CardGrid>
      <Labelled label="Bare dice">
        <RollCard roll={extraRolls.faceDangerNegativeMomentum} />
      </Labelled>
      <Labelled label="With captions">
        <RollCard
          roll={extraRolls.faceDangerNegativeMomentum}
          diceDetail="captions"
        />
      </Labelled>
      <Labelled label="Compact">
        <RollCard
          roll={extraRolls.faceDangerNegativeMomentum}
          variant="compact"
        />
      </Labelled>
    </CardGrid>
  ),
};

/**
 * A roll whose dice were rolled again says so beside its outcome, on every
 * card, a note's included, and its summary has the word.
 */
export const Rerolled: Story = {
  render: () => (
    <Stack gap="6">
      <CardGrid>
        <Labelled label="With a match">
          <RollCard roll={extraRolls.faceDangerRerolled} />
        </Labelled>
        <Labelled label="Then burned momentum">
          <RollCard roll={extraRolls.compelRerolledAndBurned} />
        </Labelled>
        <Labelled label="Compact">
          <RollCard roll={extraRolls.faceDangerRerolled} variant="compact" />
        </Labelled>
        <Labelled label="In a note">
          <RollCard roll={extraRolls.faceDangerRerolled} variant="note" />
        </Labelled>
      </CardGrid>
      <Stack maxWidth="280px">
        <Labelled label="In a narrow column">
          <RollCard
            roll={{ ...extraRolls.withstandDamageMissMatch, rerolled: true }}
            variant="compact"
          />
        </Labelled>
      </Stack>
    </Stack>
  ),
};

/**
 * A 1 on the action die gets a red ring on the d6. Datasworn doesn't say when
 * a 1 matters (only some assets and moves care), so the chip is opt-in:
 * `oneOnActionDieMatters` for when the app knows, such as an asset of the
 * character's that mentions it.
 */
export const OneOnTheActionDie: Story = {
  render: () => (
    <CardGrid>
      <Labelled label="Ring only (default)">
        <RollCard roll={sampleRolls.endureHarmOne} />
      </Labelled>
      <Labelled label="With the chip, when it matters">
        <RollCard roll={sampleRolls.endureHarmOne} oneOnActionDieMatters />
      </Labelled>
      <Labelled label="Compact">
        <RollCard roll={sampleRolls.endureHarmOne} variant="compact" />
      </Labelled>
    </CardGrid>
  ),
};

/**
 * Sundered Isles' cursed die. A 10 brings the curse: the cursed table
 * replaces the result (Cursed Island Name for Island Name) or adds to it
 * (Cursed Crew). Short of 10 the die shows quietly and nothing changes.
 */
export const CursedResults: Story = {
  render: () => (
    <Stack gap="6">
      <CardGrid>
        <Labelled label="Cursed table replaces the result">
          <RollCard roll={extraRolls.islandNameCursed} />
        </Labelled>
        <Labelled label="Cursed table adds a result">
          <RollCard roll={extraRolls.crewCursedAdds} />
        </Labelled>
        <Labelled label="Cursed die short of 10">
          <RollCard roll={extraRolls.offshoreObservations} />
        </Labelled>
      </CardGrid>
      <Stack gap="2" maxWidth="360px">
        <RollCard roll={extraRolls.islandNameCursed} variant="compact" />
        <RollCard roll={extraRolls.crewCursedAdds} variant="compact" />
        <RollCard roll={extraRolls.offshoreObservations} variant="compact" />
      </Stack>
    </Stack>
  ),
};

/**
 * Oracle results at body size. Compact cards put the roll inline after the
 * result instead of on its own line.
 */
export const OracleText: Story = {
  render: () => (
    <Stack gap="6">
      <CardGrid>
        <RollCard roll={extraRolls.sectorTrouble} />
        <RollCard roll={extraRolls.withstandDamageTable} />
        <RollCard roll={sampleRolls.actionAndTheme} />
      </CardGrid>
      <Stack gap="2" maxWidth="360px">
        <RollCard roll={extraRolls.sectorTrouble} variant="compact" />
        <RollCard roll={extraRolls.withstandDamageTable} variant="compact" />
        <RollCard roll={sampleRolls.actionAndTheme} variant="compact" />
        <RollCard roll={sampleRolls.spaceSighting} variant="compact" />
        <RollCard roll={extraRolls.clockAdvances} variant="compact" />
      </Stack>
    </Stack>
  ),
};

/** How much dice to draw: bare dice (the default), or named dice. */
export const DiceDetail: Story = {
  render: () => (
    <Stack gap="6">
      {(
        [
          ["dice", "Dice (the default)"],
          ["captions", "Captions"],
        ] as const
      ).map(([detail, title]) => (
        <Section key={detail} title={title}>
          <CardGrid>
            <RollCard roll={sampleRolls.strikeMiss} diceDetail={detail} />
            <RollCard
              roll={sampleRolls.compelBurnedMomentum}
              diceDetail={detail}
            />
            <RollCard
              roll={sampleRolls.fulfillYourVowProgress}
              diceDetail={detail}
            />
            <RollCard roll={extraRolls.crewCursedAdds} diceDetail={detail} />
          </CardGrid>
        </Section>
      ))}
    </Stack>
  ),
};

const cinderWraith = {
  challengeDieColors: ["var(--colors-danger-fg)", "var(--colors-info-fg)"] as [
    string,
    string,
  ],
  challengeDieNames: ["Cinder", "Wraith"] as [string, string],
};

/**
 * Challenge dice in colours of the caller's: Sundered Isles' cinder (red)
 * and wraith (blue). A beaten die fills with its colour and a held one is
 * only outlined, so the status still reads; the match ring stays green or
 * red by outcome.
 */
export const CinderAndWraith: Story = {
  render: () => (
    <CardGrid>
      <RollCard roll={extraRolls.secureAnAdvantageShadow} {...cinderWraith} />
      <RollCard
        roll={sampleRolls.secureAnAdvantageWeakHit}
        {...cinderWraith}
        diceDetail="captions"
      />
      <RollCard roll={sampleRolls.faceDangerStrongHit} {...cinderWraith} />
      <RollCard roll={extraRolls.withstandDamageMissMatch} {...cinderWraith} />
    </CardGrid>
  ),
};

const actions = [
  { id: "reroll", label: "Reroll", icon: <ArrowsClockwise />, onClick: fn() },
  { id: "burn", label: "Burn Momentum", icon: <Flame />, onClick: fn() },
  {
    id: "copy",
    label: "Copy",
    doneLabel: "Copied",
    icon: <Copy />,
    onClick: () => true,
  },
  {
    id: "send-to-note",
    label: "Send to Note",
    doneLabel: "Sent",
    icon: <FileText />,
    onClick: () => true,
  },
];

/**
 * Full cards keep labelled action buttons; compact ones use icons. Press Copy
 * or Send to Note: each has a `doneLabel`, so it shows a check for a moment.
 */
export const WithActions: Story = {
  render: () => (
    <Stack gap="4">
      <RollCard
        roll={sampleRolls.strikeMiss}
        actions={actions}
        onDismiss={fn()}
      />
      <RollCard
        roll={sampleRolls.strikeMiss}
        actions={actions}
        variant="compact"
      />
    </Stack>
  ),
};

/**
 * `width="content"` sizes a card to what it shows rather than the row, as
 * the game log does, so short rolls stay short. Long ones wrap at the cap
 * (`--roll-card-max-width`, 440px unless the place sets it).
 */
export const ContentWidth: Story = {
  render: () => (
    <Stack gap="2" maxWidth="560px" alignItems="flex-start">
      <RollCard
        roll={sampleRolls.askTheOracleLikely}
        variant="compact"
        width="content"
      />
      <RollCard
        roll={sampleRolls.faceDangerStrongHit}
        variant="compact"
        width="content"
      />
      <RollCard
        roll={sampleRolls.compelBurnedMomentum}
        variant="compact"
        width="content"
        diceDetail="captions"
      />
      <RollCard
        roll={extraRolls.sectorTrouble}
        variant="compact"
        width="content"
      />
      <RollCard
        roll={extraRolls.compelProtocolBot}
        variant="compact"
        width="content"
        actions={actions}
      />
    </Stack>
  ),
};

const strikeMissText =
  "Your attack fails and you must Pay the Price. Your foe gains the upper hand.";
// move:starforged/adventure/face_danger and move:starforged/adventure/compel
const faceDangerStrongHitText =
  "On a __strong hit__, you are successful. Take +1 momentum.";
const compelStrongHitText =
  "On a __strong hit__, they'll do what you want or agree to your conditions. Take +1 momentum.";

/**
 * `variant="note"` for a roll kept among other text, as a note keeps it. A
 * move's row holds its dice and outcome, beside its title in the 720px
 * column and with the outcome over smaller dice in the 340px one. With
 * `details` (here the move's outcome text) the card opens to them;
 * without, as for a stat roll made without a move, it has nothing to
 * open. An oracle's row holds its roll and whole result, which wraps in
 * balanced lines that end flush with the card, and a cursed roll's chip
 * and line; oracles have nothing to open. The game's notes lift the width
 * cap with `--roll-card-max-width: none`.
 */
export const InANote: Story = {
  render: () => (
    <Stack gap="6">
      {/* Panda reads style values when it builds, so each width is literal. */}
      {(["720px", "340px"] as const).map((columnWidth) => (
        <Stack
          key={columnWidth}
          gap="2"
          maxWidth={columnWidth === "720px" ? "720px" : "340px"}
        >
          <Text variant="label" color="muted">
            {columnWidth}
          </Text>
          <RollCard
            roll={sampleRolls.strikeMiss}
            variant="note"
            defaultOpen
            eyebrow="Kira Vale"
            summaryPrefix="Kira Vale"
            details={
              <RulesText markdown={strikeMissText} size="sm" color="muted" />
            }
            css={{ "--roll-card-max-width": "none" }}
          />
          <RollCard
            roll={extraRolls.faceDangerRerolled}
            variant="note"
            details={
              <RulesText
                markdown={faceDangerStrongHitText}
                size="sm"
                color="muted"
              />
            }
            css={{ "--roll-card-max-width": "none" }}
          />
          <RollCard
            roll={sampleRolls.compelBurnedMomentum}
            variant="note"
            details={
              <RulesText
                markdown={compelStrongHitText}
                size="sm"
                color="muted"
              />
            }
            css={{ "--roll-card-max-width": "none" }}
          />
          <RollCard
            roll={{
              ...sampleRolls.secureAnAdvantageWeakHit,
              moveName: undefined,
            }}
            variant="note"
            css={{ "--roll-card-max-width": "none" }}
          />
          {[
            sampleRolls.askTheOracleLikely,
            extraRolls.sectorTrouble,
            extraRolls.islandNameCursed,
            extraRolls.crewCursedAdds,
          ].map((roll) => (
            <RollCard
              key={roll.oracleName}
              roll={roll}
              variant="note"
              css={{ "--roll-card-max-width": "none" }}
            />
          ))}
        </Stack>
      ))}
    </Stack>
  ),
};

/** Long names wrap; the dismiss button keeps its corner. */
export const LongText: Story = {
  render: () => (
    <Stack gap="4" maxWidth="320px">
      <RollCard
        roll={extraRolls.compelProtocolBot}
        diceDetail="captions"
        onDismiss={fn()}
      />
      <RollCard roll={extraRolls.clockAdvances} onDismiss={fn()} />
      <RollCard roll={extraRolls.sectorTrouble} variant="compact" />
    </Stack>
  ),
};

export const Dismissable: Story = {
  render: function Render() {
    const [shown, setShown] = useState(true);
    return shown ? (
      <RollCard
        roll={sampleRolls.askTheOracleLikely}
        onDismiss={() => setShown(false)}
        elevated
        animateIn
      />
    ) : (
      <Button onClick={() => setShown(true)}>Show the roll again</Button>
    );
  },
};

/**
 * `practice` for a roll made while practice is on, which is never saved: an
 * accent outline, the size of any other card, with the words in `eyebrow`
 * and `summaryPrefix`. A cursed oracle keeps its own border.
 */
export const Practice: Story = {
  render: () => (
    <CardGrid>
      <Labelled label="Saved">
        <RollCard
          roll={sampleRolls.faceDangerStrongHit}
          onDismiss={fn()}
          elevated
        />
      </Labelled>
      <Labelled label="Practice">
        <RollCard
          roll={sampleRolls.faceDangerStrongHit}
          practice
          eyebrow="Practice, not saved"
          summaryPrefix="Practice, not saved"
          onDismiss={fn()}
          elevated
        />
      </Labelled>
      <Labelled label="Practice, cursed">
        <RollCard
          roll={extraRolls.islandNameCursed}
          practice
          eyebrow="Practice, not saved"
          summaryPrefix="Practice, not saved"
          onDismiss={fn()}
          elevated
        />
      </Labelled>
    </CardGrid>
  ),
};

function ToastDemo() {
  const toast = useToast();
  const show = (roll: RollData) =>
    toast.custom(
      ({ dismiss }) => (
        <RollCard roll={roll} onDismiss={dismiss} elevated animateIn />
      ),
      { announcement: getRollSummary(roll, i18next.t) },
    );
  return (
    <HStack gap="2" flexWrap="wrap">
      <Button onClick={() => show(sampleRolls.faceDangerStrongHit)}>
        Roll Face Danger
      </Button>
      <Button onClick={() => show(sampleRolls.fulfillYourVowProgress)}>
        Roll Fulfill Your Vow
      </Button>
      <Button onClick={() => show(sampleRolls.actionAndTheme)}>
        Roll Action and Theme
      </Button>
      <Button onClick={() => show(extraRolls.islandNameCursed)}>
        Roll Island Name
      </Button>
    </HStack>
  );
}

export const InAToast: Story = {
  render: () => <ToastDemo />,
};

/** What screen readers read in place of each card. */
export const Summaries: Story = {
  render: () => (
    <Stack gap="2" maxWidth="640px" fontSize="sm">
      {Object.entries(allRolls).map(([key, roll]) => (
        <p key={key}>{getRollSummary(roll, i18next.t)}</p>
      ))}
    </Stack>
  ),
};
