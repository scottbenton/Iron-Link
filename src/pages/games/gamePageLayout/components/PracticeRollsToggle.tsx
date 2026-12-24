import { PracticeToggle } from "ui/game/PracticeToggle";

import { useAppState, usePracticeRolls } from "stores/appState.store";

/** The game page's practice setting, which `useSyncGame` turns off on leaving. */
export function PracticeRollsToggle() {
  const practice = usePracticeRolls();
  const setPractice = useAppState((state) => state.setPracticeRolls);

  return <PracticeToggle checked={practice} onCheckedChange={setPractice} />;
}
