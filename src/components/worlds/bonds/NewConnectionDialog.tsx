import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { parseRepositoryErrorAndCreateSnackbar } from "providers/SnackbarProvider";

import { Button } from "ui/components/Button";
import { Combobox } from "ui/components/Combobox";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { Select } from "ui/components/Select";
import { Stack } from "ui/primitives";

import { useUID } from "stores/auth.store";
import { useWorldPermission } from "stores/world.store";
import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";
import { useWorldEntryConnections } from "stores/worldEntryBonds.store";

import { WorldPermission } from "repositories/shared.types";
import { Difficulty } from "repositories/tracks.repository";

import { IWorldConnectionNew } from "services/worldEntryBonds.service";

import { getWorldEntryVisibilityPermissions } from "../entries/worldEntryPermissions";
import { CONNECTION_RANKS, getRankLabel } from "./worldBondLabels";

const PARTY = "party";
// The NPC field's value while it holds a name to create.
const NEW_NPC = "new-npc";

type NpcOption = { entryId: string; name: string } | { create: string };

export interface NewConnectionDialogProps {
  onClose: () => void;
  gameId: string;
  worldId: string;
  characterId: string;
  characterName: string;
  // Whether the game has other characters to share a connection with.
  canShare: boolean;
  // Resolves to nothing when it failed (and said so).
  onCreate: (connection: IWorldConnectionNew) => Promise<unknown>;
}

// A new connection from the character sheet: with an NPC of the world (one
// already there, or a new one named here), for this character or the whole
// party, at a rank. Mount it to open it, so each opening starts empty.
export function NewConnectionDialog({
  onClose,
  gameId,
  worldId,
  characterId,
  characterName,
  canShare,
  onCreate,
}: NewConnectionDialogProps) {
  const { t } = useTranslation();
  const uid = useUID();
  const permission = useWorldPermission();
  const canCreateEntry =
    !!uid &&
    !!permission &&
    permission !== WorldPermission.None &&
    permission !== WorldPermission.Viewer;
  const createEntry = useWorldEntriesStore((store) => store.createEntry);
  const entries = useWorldEntriesStore((store) => store.entryState.entries);
  const categories = useWorldCategoriesStore((store) => store.categories);
  const connections = useWorldEntryConnections();

  const bondCategories = useMemo(
    () =>
      Object.entries(categories)
        .filter(([, category]) => category.supportsBonds)
        .sort(([, a], [, b]) => a.sortOrder - b.sortOrder)
        .map(([id, category]) => ({ id, name: category.name })),
    [categories],
  );

  const [npc, setNpc] = useState<NpcOption | null>(null);
  const [input, setInput] = useState("");
  const [categoryId, setCategoryId] = useState(bondCategories[0]?.id ?? "");
  const [owner, setOwner] = useState(characterId);
  const [rank, setRank] = useState<Difficulty | null>(null);
  const [saving, setSaving] = useState(false);
  const npcRef = useRef<HTMLInputElement>(null);

  // Connections already made in this game, by entry.
  const taken = useMemo(() => {
    const byEntry: Record<string, (string | null)[]> = {};
    Object.values(connections)
      .filter((connection) => connection.gameId === gameId)
      .forEach((connection) => {
        (byEntry[connection.entryId] ??= []).push(connection.characterId);
      });
    return byEntry;
  }, [connections, gameId]);

  // An entry can take a party connection while no one has one with it, and
  // this character's while neither they nor the party have one.
  const available = (entryId: string, forParty: boolean) => {
    const holders = taken[entryId] ?? [];
    return forParty
      ? holders.length === 0
      : !holders.includes(null) && !holders.includes(characterId);
  };

  const forParty = owner === PARTY;
  const options: NpcOption[] = useMemo(() => {
    const bondCategoryIds = new Set(bondCategories.map(({ id }) => id));
    return Object.values(entries)
      .filter(
        (entry) =>
          entry.worldId === worldId &&
          bondCategoryIds.has(entry.categoryId) &&
          available(entry.id, forParty),
      )
      .map((entry) => ({ entryId: entry.id, name: entry.name }))
      .sort((a, b) => a.name.localeCompare(b.name));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries, worldId, bondCategories, taken, forParty, characterId]);

  const query = input.trim();
  const ready = !!npc && !!rank;
  // A name can be added as a new NPC when no entry of the world has it.
  const lowered = query.toLowerCase();
  const nameTaken = Object.values(entries).some(
    (entry) =>
      entry.worldId === worldId && entry.name.toLowerCase() === lowered,
  );
  const canCreateNpc =
    canCreateEntry && bondCategories.length > 0 && !!query && !nameTaken;
  const npcOptions = [
    ...options.map((option) => ({
      value: "entryId" in option ? option.entryId : "",
      label: "entryId" in option ? option.name : "",
    })),
    ...(npc && "create" in npc ? [{ value: NEW_NPC, label: npc.create }] : []),
  ];
  const npcValue = npc ? ("create" in npc ? NEW_NPC : npc.entryId) : null;

  const handleSubmit = async () => {
    if (!ready || saving || !npc || !rank) return;
    setSaving(true);
    try {
      let entryId: string;
      if ("create" in npc) {
        if (!uid || !categoryId) return;
        const { readPermissions, editPermissions } =
          getWorldEntryVisibilityPermissions("everyone");
        entryId = await createEntry(
          uid,
          worldId,
          categoryId,
          npc.create,
          readPermissions,
          editPermissions,
        );
      } else {
        entryId = npc.entryId;
      }
      const created = await onCreate({
        entryId,
        gameId,
        characterId: forParty ? null : characterId,
        rank,
      });
      if (created) onClose();
    } catch (error) {
      parseRepositoryErrorAndCreateSnackbar(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      size="xs"
      onSubmit={handleSubmit}
      initialFocus={npcRef}
    >
      <DialogHeader
        title={t("character.connections.new-title", "New Connection")}
      />
      <DialogBody>
        <Stack gap="4">
          <Combobox
            ref={npcRef}
            label={t("character.connections.npc", "NPC")}
            options={npcOptions}
            value={npcValue}
            onValueChange={(next) => {
              if (next === NEW_NPC) return;
              const entry = options.find(
                (option) => "entryId" in option && option.entryId === next,
              );
              setNpc(entry ?? null);
            }}
            inputValue={input}
            onInputValueChange={setInput}
            onCreate={
              canCreateNpc
                ? (name) => {
                    setNpc({ create: name });
                    setInput(name);
                  }
                : undefined
            }
            createLabel={(name) =>
              t("character.connections.create-npc", 'Create "{{name}}"', {
                name,
              })
            }
            emptyLabel={t(
              "character.connections.no-npcs",
              "Type a name to add an NPC",
            )}
            description={
              npc && "create" in npc
                ? t(
                    "character.connections.new-npc",
                    "A new NPC, added to the world.",
                  )
                : undefined
            }
          />
          {npc && "create" in npc && bondCategories.length > 1 && (
            <Select
              label={t("character.connections.category", "Add to")}
              options={bondCategories.map((category) => ({
                value: category.id,
                label: category.name,
              }))}
              value={categoryId}
              onValueChange={(next) => next && setCategoryId(next)}
            />
          )}
          {canShare && (
            <Select
              label={t("character.connections.for", "For")}
              options={[
                { value: characterId, label: characterName },
                {
                  value: PARTY,
                  label: t("character.connections.for-party", "The party"),
                },
              ]}
              value={owner}
              onValueChange={(next) => {
                if (!next) return;
                setOwner(next);
                setNpc(null);
                setInput("");
              }}
            />
          )}
          <Select<Difficulty>
            required
            label={t("worlds.bonds.rank", "Rank")}
            options={CONNECTION_RANKS.map((option) => ({
              value: option,
              label: getRankLabel(option, t),
            }))}
            value={rank}
            onValueChange={setRank}
          />
        </Stack>
      </DialogBody>
      <DialogActions>
        <Button variant="ghost" onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={!ready}
          loading={saving}
          loadingLabel={t(
            "character.connections.creating",
            "Creating Connection",
          )}
        >
          {t("character.connections.create", "Create Connection")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
