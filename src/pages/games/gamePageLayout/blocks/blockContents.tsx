import { MoveTree } from "components/datasworn/MoveTree";
import { OracleTree } from "components/datasworn/OracleTree";

import { AssetsSection } from "pages/games/characterSheet/components/AssetsSection";
import { CharacterSection } from "pages/games/characterSheet/components/CharacterSection";
import { GameLog } from "pages/games/characterSheet/components/GameLog";
import { NotesSection } from "pages/games/characterSheet/components/NotesSection";
import { SecondScreenSectionSettings } from "pages/games/characterSheet/components/SecondScreenSection";
import { TracksSection } from "pages/games/characterSheet/components/TracksSection";
import { CharactersAndUsersTab } from "pages/games/overviewSheet/CharactersAndUsersTab";
import { GameOverviewHeader } from "pages/games/overviewSheet/GameOverviewHeader";

export interface BlockContentProps {
  /** The block is the open tab of its slot, so it counts as being read. */
  open: boolean;
}

// One component per block, at module scope so React keeps the same component
// type from one render to the next.

export function CharacterSheetContent() {
  return <CharacterSection />;
}

export function GameOverviewContent() {
  return (
    <>
      <GameOverviewHeader />
      <CharactersAndUsersTab />
    </>
  );
}

export function AssetsContent() {
  return <AssetsSection />;
}

export function TracksContent() {
  return <TracksSection />;
}

export function MovesContent() {
  return <MoveTree />;
}

export function OraclesContent() {
  return <OracleTree />;
}

export function GameLogContent(props: BlockContentProps) {
  return <GameLog open={props.open} />;
}

export function SecondScreenContent() {
  return <SecondScreenSectionSettings />;
}

export function NotesContent() {
  return <NotesSection />;
}
