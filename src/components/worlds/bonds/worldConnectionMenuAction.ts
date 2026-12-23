// One entry in a connection's menu, above its rank: sharing it with the
// party, keeping it for one character, or removing it.
export interface WorldConnectionMenuAction {
  key: string;
  label: string;
  // Shown under a label, such as why the action is unavailable.
  secondary?: string;
  disabled?: boolean;
  onClick: () => void;
}
