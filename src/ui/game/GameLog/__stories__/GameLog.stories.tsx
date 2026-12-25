import { ArrowsClockwise, Copy, Flame } from "@phosphor-icons/react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReactNode, useState } from "react";
import { fn } from "storybook/test";

import { Box, Stack } from "ui/primitives";

import { Text } from "../../../components/Text";
import { sampleCharacters } from "../../../docs/fixtures/characters";
import { sampleRolls } from "../../../docs/fixtures/rolls";
import { CharacterPortrait } from "../../CharacterPortrait";
import { extraRolls } from "../../RollCard/RollCard.fixtures";
import { GameLog, GameLogAuthor, GameLogEntry } from "../GameLog";

const [kira, orrin, senna] = sampleCharacters;

const author = (
  character: (typeof sampleCharacters)[number],
  isYou = false,
): GameLogAuthor => ({
  name: character.name,
  writtenBy: character.playerName,
  isYou,
  portrait: <CharacterPortrait name={character.name} size="sm" decorative />,
});

const guide: GameLogAuthor = { name: "Jamie", writtenBy: "Guide" };

/**
 * Earlier days at their clock time. Today's entries are placed as if it were
 * now 8:15 PM, so they read as minutes and hours ago whenever the story is
 * opened rather than landing in the future.
 */
const at = (daysAgo: number, hours: number, minutes: number) => {
  if (daysAgo === 0) {
    const minutesBefore = 20 * 60 + 15 - (hours * 60 + minutes);
    return new Date(Date.now() - minutesBefore * 60_000);
  }
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date;
};

const rollActions = [
  { id: "reroll", label: "Reroll", icon: <ArrowsClockwise />, onClick: fn() },
  { id: "burn", label: "Burn Momentum", icon: <Flame />, onClick: fn() },
  { id: "copy", label: "Copy", icon: <Copy />, onClick: fn() },
];

/**
 * A session with every roll type the app logs (action, progress, special
 * track, oracle, cursed oracle, clock) between plain text messages.
 */
const fullLog: GameLogEntry[] = [
  {
    id: "1",
    kind: "message",
    author: guide,
    timestamp: at(3, 19, 2),
    message:
      "The airlock hisses open onto the derelict. Lights flicker somewhere deep inside.",
  },
  {
    id: "2",
    kind: "roll",
    author: author(kira, true),
    timestamp: at(3, 19, 5),
    roll: sampleRolls.spaceSighting,
  },
  {
    id: "3",
    kind: "roll",
    author: author(kira, true),
    timestamp: at(1, 20, 14),
    roll: sampleRolls.faceDangerStrongHit,
    actions: rollActions,
  },
  {
    id: "4",
    kind: "message",
    author: author(kira, true),
    timestamp: at(1, 20, 15),
    message:
      "Kira vaults the collapsing gantry and lands on the far side.\nMarking momentum.",
  },
  {
    id: "5",
    kind: "roll",
    author: author(orrin),
    timestamp: at(1, 20, 21),
    roll: sampleRolls.strikeMiss,
  },
  {
    id: "6",
    kind: "message",
    author: author(orrin),
    timestamp: at(1, 20, 22),
    message: "That did not go well.",
  },
  {
    id: "7",
    kind: "roll",
    author: author(orrin),
    timestamp: at(1, 20, 24),
    roll: extraRolls.withstandDamageMissMatch,
  },
  {
    id: "8",
    kind: "roll",
    author: author(kira, true),
    timestamp: at(1, 20, 30),
    roll: extraRolls.faceDangerNegativeMomentum,
  },
  {
    id: "9",
    kind: "roll",
    author: author(kira, true),
    timestamp: at(1, 20, 31),
    roll: sampleRolls.compelBurnedMomentum,
  },
  {
    id: "10",
    kind: "roll",
    author: guide,
    timestamp: at(0, 18, 40),
    roll: sampleRolls.actionAndTheme,
    guideOnly: true,
  },
  {
    id: "11",
    kind: "message",
    author: guide,
    timestamp: at(0, 18, 41),
    message:
      "Note to self: the raiders are trying to evade the patrols, not fight.",
    guideOnly: true,
  },
  {
    id: "12",
    kind: "roll",
    author: guide,
    timestamp: at(0, 18, 43),
    roll: extraRolls.clockAdvances,
  },
  {
    id: "13",
    kind: "roll",
    author: author(senna),
    timestamp: at(0, 18, 47),
    roll: sampleRolls.askTheOracleLikely,
  },
  {
    id: "14",
    kind: "roll",
    author: author(senna),
    timestamp: at(0, 18, 50),
    roll: extraRolls.islandNameCursed,
  },
  {
    id: "15",
    kind: "roll",
    author: author(senna),
    timestamp: at(0, 18, 51),
    roll: extraRolls.crewCursedAdds,
  },
  {
    id: "16",
    kind: "message",
    author: author(senna),
    timestamp: at(0, 18, 53),
    message:
      "Blight it is. Nobody aboard wants to say the name out loud.\n\nSenna marks the island on the chart anyway, and circles it twice.",
  },
  {
    id: "17",
    kind: "roll",
    author: author(senna),
    timestamp: at(0, 18, 55),
    roll: sampleRolls.fulfillYourVowProgress,
  },
  {
    id: "18",
    kind: "roll",
    author: author(kira, true),
    timestamp: at(0, 19, 2),
    roll: extraRolls.continueALegacyQuests,
  },
  {
    id: "19",
    kind: "roll",
    author: author(orrin),
    timestamp: at(0, 19, 6),
    roll: sampleRolls.takeDecisiveActionProgress,
  },
  {
    id: "20",
    kind: "message",
    author: author(orrin),
    timestamp: at(0, 19, 7),
    message: "Got him.",
  },
];

function Frame(props: {
  children: ReactNode;
  height?: string;
  width?: string;
}) {
  return (
    <Box
      height={props.height ?? "640px"}
      width={props.width}
      maxWidth={props.width ? "100%" : "420px"}
      borderWidth="1px"
      borderColor="border.default"
      borderRadius="lg"
      overflow="hidden"
    >
      {props.children}
    </Box>
  );
}

const meta = {
  title: "Game/GameLog",
  component: GameLog,
  args: { entries: fullLog },
  argTypes: {
    groupWithinMinutes: { control: { type: "number", min: 0, step: 1 } },
  },
  decorators: [
    (Story, context) =>
      context.parameters.noFrame ? (
        <Story />
      ) : (
        <Frame>
          <Story />
        </Frame>
      ),
  ],
} satisfies Meta<typeof GameLog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullLog: Story = {
  render: function Render(args) {
    const [entries, setEntries] = useState(args.entries);
    return (
      <GameLog
        {...args}
        entries={entries}
        hasMore
        onLoadMore={fn()}
        onSend={(message) =>
          new Promise<void>((resolve) =>
            setTimeout(() => {
              setEntries((current) => [
                ...current,
                {
                  id: `${current.length + 1}`,
                  kind: "message",
                  author: author(kira, true),
                  timestamp: new Date(),
                  message,
                },
              ]);
              resolve();
            }, 400),
          )
        }
      />
    );
  },
};

/** Only chat: plain text, line breaks kept, a Guide only note. */
export const PlainText: Story = {
  args: {
    entries: fullLog.filter((entry) => entry.kind === "message"),
    onSend: fn(),
  },
};

/** Filters above the entries: everything, chat only, or Kira's own. */
export const Filters: Story = {
  render: function Render(args) {
    const [filter, setFilter] = useState("all");
    const entries = args.entries.filter((entry) =>
      filter === "chat"
        ? entry.kind === "message"
        : filter === "mine"
          ? entry.author.isYou
          : true,
    );
    return (
      <GameLog
        {...args}
        entries={entries}
        filters={[
          { value: "all", label: "All" },
          { value: "chat", label: "Chat" },
          { value: "mine", label: "Mine" },
        ]}
        filter={filter}
        onFilterChange={setFilter}
        onSend={fn()}
      />
    );
  },
};

export const Empty: Story = {
  args: { entries: [], onSend: fn() },
};

export const Loading: Story = {
  args: { entries: [], loading: true, onSend: fn() },
};

export const ViewerWithoutComposer: Story = {
  args: { entries: fullLog.filter((entry) => !entry.guideOnly) },
};

/**
 * Like a chat, entries sit on their author's side (yours on the right) and
 * rolls and messages are only as wide as they need, up to 400px, always
 * leaving a gap on the far side. The same log at a narrow column, a phone,
 * a wide column and a notes tab (centred 640px rail).
 */
export const ColumnWidths: Story = {
  parameters: { noFrame: true, layout: "fullscreen" },
  render: (args) => (
    <Stack gap="6" padding="4">
      {(
        [
          ["Narrow column, 300px", "300px", undefined],
          ["Phone, 375px", "375px", undefined],
          ["Wide column, 720px", "720px", undefined],
          ["Notes tab, 960px with a 640px rail", "960px", "640px"],
        ] as [string, string, string | undefined][]
      ).map(([title, width, rail]) => (
        <Stack key={title} gap="2">
          <Text variant="label" as="h2" color="muted">
            {title}
          </Text>
          <Frame width={width} height="560px">
            <GameLog {...args} maxContentWidth={rail} onSend={fn()} />
          </Frame>
        </Stack>
      ))}
    </Stack>
  ),
};

const longNamed: (typeof sampleCharacters)[number] = {
  ...senna,
  id: "long",
  name: "Senna Ash-Eye of the Drowned Archive",
  playerName: "Alexandria Montgomery-Okafor",
};

const headerLog: GameLogEntry[] = [
  {
    id: "h1",
    kind: "message",
    author: guide,
    timestamp: at(0, 20, 2),
    message: "The tide is turning. You have until the bell rings twice.",
  },
  {
    id: "h2",
    kind: "roll",
    author: author(longNamed),
    timestamp: at(0, 20, 4),
    roll: sampleRolls.secureAnAdvantageWeakHit,
  },
  {
    id: "h3",
    kind: "message",
    author: author(longNamed),
    timestamp: at(0, 20, 5),
    message: "Senna wedges the door with a broken oar.",
  },
  {
    id: "h4",
    kind: "roll",
    author: author(kira, true),
    timestamp: at(0, 20, 7),
    roll: sampleRolls.faceDangerStrongHit,
    actions: rollActions,
  },
  {
    id: "h5",
    kind: "message",
    author: { name: "Phoebe", isYou: false },
    timestamp: at(0, 20, 8),
    message: "Back in five, grabbing snacks.",
  },
  {
    id: "h6",
    kind: "roll",
    author: guide,
    timestamp: at(0, 20, 9),
    roll: extraRolls.clockAdvances,
    guideOnly: true,
  },
  {
    id: "h7",
    kind: "message",
    author: { name: "Scott", isYou: true },
    timestamp: at(0, 20, 10),
    message: "Same, pausing here.",
  },
  {
    id: "h8",
    kind: "roll",
    author: author(orrin),
    timestamp: at(0, 20, 12),
    roll: sampleRolls.askTheOracleLikely,
  },
];

const guideOnlyLog: GameLogEntry[] = [
  {
    id: "g1",
    kind: "roll",
    author: author(orrin),
    timestamp: at(0, 19, 50),
    roll: sampleRolls.faceDangerStrongHit,
  },
  {
    id: "g2",
    kind: "roll",
    author: guide,
    timestamp: at(0, 19, 58),
    roll: sampleRolls.actionAndTheme,
    guideOnly: true,
  },
  {
    id: "g3",
    kind: "roll",
    author: guide,
    timestamp: at(0, 19, 59),
    roll: extraRolls.clockAdvances,
    actions: rollActions,
    guideOnly: true,
  },
  {
    id: "g4",
    kind: "message",
    author: guide,
    timestamp: at(0, 20, 0),
    message: "The patrol is closer than they think.",
    guideOnly: true,
  },
  {
    id: "g5",
    kind: "roll",
    author: { ...guide, isYou: true },
    timestamp: at(0, 20, 6),
    roll: extraRolls.withstandDamageMissMatch,
    actions: rollActions,
    guideOnly: true,
  },
];

/**
 * Guide only rolls are one card: the dashed secret frame with its "Guide
 * only" label is the roll's own frame, and the roll fills it with its usual
 * padding, as wide as an ordinary roll (the first entry). Guide only
 * messages sit in the same frame. Screen readers hear "Guide only" in each
 * entry's heading.
 */
export const GuideOnly: Story = {
  args: { entries: guideOnlyLog, onSend: fn() },
};

/**
 * Names under each header: long character and player names, the Guide (no
 * character, "Guide" in the player's place), a player writing without a
 * character, a Guide only entry, and your own entries on the right.
 */
export const Names: Story = {
  args: { entries: headerLog },
};
