import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { MemoryRouter, Route, Routes } from "react-router";

import { AppUIProvider } from "providers/AppUIProvider";

import { RecentRolls } from "components/characters/rolls/RecentRolls";

import { AdvancedFeaturesDialog } from "components/Layout/AdvancedFeaturesDialog";

import { LiveRegion } from "ui/components/Announcer";
import { Box } from "ui/primitives";

import { NoteView } from "pages/games/characterSheet/components/NotesSection/NoteView";

import { useAuthStore } from "stores/auth.store";
import { GamePermission, useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";
import { useGameLogStore } from "stores/gameLog.store";
import { useNotesStore } from "stores/notes.store";

import { RULESETS, loadRules } from "tests/datasworn/rulesets";

const character = (id: string, name: string, iron: number, adds: number) => ({
  id, uid: "me", name, gameId: "game",
  stats: { edge: 1, heart: 2, iron, shadow: 1, wits: 2 },
  conditionMeters: { health: 5, spirit: 4, supply: 3 },
  momentum: 2, adds, specialTracks: {}, editPermissions: "only_owner",
});

function seed(options: { all: boolean; fail: boolean }) {
  loadRules(options.all ? RULESETS.starforged : RULESETS.starforged.slice(0, 1));
  useAuthStore.setState({ uid: "me" });
  useGameStore.setState({ gameId: "game", game: { gameType: "co-op", conditionMeters: {} } as never, gamePermissions: GamePermission.Guide });
  useGameCharactersStore.setState({
    characters: { kai: character("kai", "Kai", 3, 0), ash: character("ash", "Ash", 1, 1) } as never,
    updateCharacterAdds: () => Promise.resolve(),
  });
  useGameLogStore.setState({
    createLog: (id, log) => new Promise((resolve, reject) => setTimeout(() => {
      if (options.fail) return reject(new Error("offline"));
      useGameLogStore.setState((s) => ({ logs: { ...s.logs, [id]: log } }));
      resolve(id);
    }, 400)),
    getGameLog: (id) => { const log = useGameLogStore.getState().logs[id]; return log ? Promise.resolve(log) : Promise.reject(new Error("no")); },
  });
  useNotesStore.setState({
    getNoteContent: () => Promise.resolve({ content: new Uint8Array() } as never),
    getNoteContentStore: () => ({ read: () => Promise.resolve({ updatedAt: "1" }), write: () => Promise.resolve("2"), writeBeacon: () => {} }) as never,
  });
  useNotesStore.setState((s) => {
    s.noteState.notes = { note: { id: "note", title: "Session one", creator: "me", readPermissions: "all_players" } as never };
    s.noteState.permissions = { note: { canEdit: true, canDelete: true, canChangePermissions: true } as never };
  });
}

function Trial(props: { all: boolean; fail: boolean }) {
  useState(() => seed(props));
  const [open, setOpen] = useState(false);
  return (
    <MemoryRouter initialEntries={["/games/game"]}>
      <AppUIProvider>
          <RecentRolls>
            <LiveRegion id="live-region" />
            <button onClick={() => setOpen(true)}>Advanced</button>
            <AdvancedFeaturesDialog open={open} onClose={() => setOpen(false)} />
            <Box css={{ height: "100dvh", display: "flex", flexDirection: "column", maxWidth: "760px", marginInline: "auto" }}>
              <Routes>
                <Route path="/games/:gameId" element={<NoteView openNoteId="note" />} />
              </Routes>
            </Box>
          </RecentRolls>
      </AppUIProvider>
    </MemoryRouter>
  );
}

const meta = { title: "Trial/Slash", component: Trial, parameters: { layout: "fullscreen" } } satisfies Meta<typeof Trial>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Starforged: Story = { args: { all: false, fail: false } };
export const EveryExpansion: Story = { args: { all: true, fail: false } };
export const FailedSave: Story = { args: { all: false, fail: true } };
