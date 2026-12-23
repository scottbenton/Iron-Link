import { LinkComponent } from "components/LinkComponent";
import { useWorldBondActions } from "components/worlds/bonds/useWorldBondActions";
import { useWorldBondMechanics } from "components/worlds/bonds/useWorldBondMechanics";
import { useWorldEntryNotesLinkProps } from "components/worlds/bonds/useWorldEntryNotesLinkProps";

import { BondItem, BondsSection } from "ui/game/TracksPanel";

import { useWorldEntriesStore } from "stores/worldEntries.store";
import {
  useCharacterBonds,
  useListenToCharacterBonds,
  useWorldEntryBondsStore,
} from "stores/worldEntryBonds.store";

import { useCanEditCharacter } from "../../hooks/useCanEditCharacter";
import { useCharacterIdOptional } from "../../hooks/useCharacterId";
import { useGameWorldId } from "../NotesSection/hooks/useGameWorld";

// The open character's Ironlands bonds with entries of the game's world,
// under its other tracks like Starforged connections (CharacterConnections).
// Each links back to its entry in Notes, where bonds are formed.
export function CharacterWorldBonds() {
  const characterId = useCharacterIdOptional();
  const canEdit = useCanEditCharacter();
  const worldId = useGameWorldId();
  const mechanics = useWorldBondMechanics();
  const isBond = mechanics?.kind === "bond";
  useListenToCharacterBonds(worldId && isBond ? characterId : undefined);
  const entries = useWorldEntriesStore((store) => store.entryState.entries);
  const bonds = useCharacterBonds(characterId)
    .filter((bond) => bond.worldId === worldId && entries[bond.entryId])
    .sort((a, b) =>
      entries[a.entryId].name.localeCompare(entries[b.entryId].name),
    );
  const actions = useWorldBondActions(mechanics);
  const getEntryLinkProps = useWorldEntryNotesLinkProps(worldId);
  const loaded = useWorldEntryBondsStore(
    (store) => store.loading[`character:${characterId}`] === false,
  );

  // The section decides whether it starts open from its count, so it waits
  // for the bonds.
  if (!characterId || !worldId || !isBond || !loaded) return null;

  const items: BondItem[] = bonds.map((bond) => {
    const linkProps = getEntryLinkProps(entries[bond.entryId]);
    return {
      id: bond.entryId,
      label: entries[bond.entryId].name,
      linkRender: linkProps && <LinkComponent {...linkProps} />,
    };
  });

  return (
    <BondsSection
      bonds={items}
      readOnly={!canEdit}
      onClear={(entryId) => {
        const bond = bonds.find((item) => item.entryId === entryId);
        if (bond) actions.setBond(bond, false);
      }}
    />
  );
}
