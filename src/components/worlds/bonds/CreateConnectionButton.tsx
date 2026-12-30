import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuSubmenu,
  MenuTrigger,
} from "ui/components/Menu";
import { PlusIcon } from "ui/icons";

import { useChallengeRanks } from "hooks/datasworn/useChallengeRanks";

export type ConnectionTarget = { characterId: string | null; label: string };

// "Create a connection", then who it is for (skipped in a game with one
// character), then its rank.
export function CreateConnectionButton({
  targets,
  askTarget,
  onCreate,
}: {
  targets: ConnectionTarget[];
  askTarget: boolean;
  onCreate: (characterId: string | null, rank: string) => void;
}) {
  const { t } = useTranslation();
  const challengeRanks = useChallengeRanks();
  const ranks = (target: ConnectionTarget) => (
    <MenuGroup label={t("worlds.bonds.rank", "Rank")}>
      {challengeRanks.map((rank) => (
        <MenuItem
          key={rank.key}
          onClick={() => onCreate(target.characterId, rank.key)}
        >
          {rank.label}
        </MenuItem>
      ))}
    </MenuGroup>
  );
  return (
    <Menu>
      <MenuTrigger
        render={<Button variant="outline" size="sm" startIcon={<PlusIcon />} />}
      >
        {t("worlds.bonds.connect", "Create a connection")}
      </MenuTrigger>
      <MenuContent align="start">
        {askTarget ? (
          <MenuGroup
            label={t("worlds.bonds.connect-for", "Create a connection for")}
          >
            {targets.map((target) => (
              <MenuSubmenu
                key={target.characterId ?? "party"}
                label={target.label}
              >
                {ranks(target)}
              </MenuSubmenu>
            ))}
          </MenuGroup>
        ) : (
          ranks(targets[0])
        )}
      </MenuContent>
    </Menu>
  );
}
