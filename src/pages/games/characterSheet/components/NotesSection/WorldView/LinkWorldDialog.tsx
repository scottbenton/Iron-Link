import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { CreateWorldForm } from "components/worlds/CreateWorldForm";
import { WorldOracleChangeWarning } from "components/worlds/WorldOracleChangeWarning";

import { Button } from "ui/components/Button";
import { Card, CardActionArea } from "ui/components/Card";
import { useConfirm } from "ui/components/ConfirmDialog";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { Divider } from "ui/components/Divider";
import { Progress } from "ui/components/Progress";
import { Text } from "ui/components/Text";
import { GlobeIcon } from "ui/icons";
import { Box, Flex, HStack, Stack } from "ui/primitives";

import { useGameId } from "pages/games/gamePageLayout/hooks/useGameId";

import { useGameStore } from "stores/game.store";
import { useNotesStore } from "stores/notes.store";
import { useLoadUsersWorlds, useUsersWorlds } from "stores/users.worlds.store";
import { useWorldStore } from "stores/world.store";

import { getWorldSettingLabel } from "lib/worldSettings";

import { useGameWorldId } from "../hooks/useGameWorld";

export interface LinkWorldDialogProps {
  open: boolean;
  onClose: () => void;
}

// Linking and creating are one user intent ("give this game a world"), so they
// share a dialog: the list is the default, and creating drops the new world
// straight into the game without leaving the session.
export function LinkWorldDialog(props: LinkWorldDialogProps) {
  const { open, onClose } = props;

  const { t } = useTranslation();
  const confirm = useConfirm();
  const gameId = useGameId();
  const game = useGameStore((store) => store.game);

  // Not otherwise loaded inside a game.
  useLoadUsersWorlds();
  const worlds = useUsersWorlds((store) => store.worlds);
  const worldsLoading = useUsersWorlds((store) => store.loading);

  const currentWorldId = useGameWorldId();
  const openItemTab = useNotesStore((store) => store.openItemTab);
  const closeTabsMatching = useNotesStore((store) => store.closeTabsMatching);
  const linkGameToWorld = useWorldStore((store) => store.linkGameToWorld);

  const [mode, setMode] = useState<"link" | "create">("link");
  const [linkingWorldId, setLinkingWorldId] = useState<string | null>(null);

  // Worlds the user can only reach through a linked game (role null) are left
  // out: linking is the one operation that adds an audience to a world, so the
  // RPC requires explicit rights and would reject them.
  const eligibleWorlds = useMemo(
    () =>
      Object.entries(worlds)
        .filter(
          ([worldId, world]) =>
            worldId !== currentWorldId &&
            (world.role === "owner" || world.role === "editor"),
        )
        .sort(([, a], [, b]) => a.name.localeCompare(b.name)),
    [worlds, currentWorldId],
  );

  const handleClose = useCallback(() => {
    setMode("link");
    onClose();
  }, [onClose]);

  const linkWorld = useCallback(
    (worldId: string) => {
      setLinkingWorldId(worldId);
      // The result carries divergences for a later task; nothing reads it yet.
      linkGameToWorld(gameId, worldId)
        .then(() => {
          setLinkingWorldId(null);
          if (currentWorldId && currentWorldId !== worldId) {
            closeTabsMatching("world", currentWorldId);
          }
          openItemTab({
            type: "world",
            id: worldId,
            replaceCurrent: false,
            disallowDuplicates: true,
          });
          handleClose();
        })
        .catch(() => {
          setLinkingWorldId(null);
        });
    },
    [
      gameId,
      currentWorldId,
      linkGameToWorld,
      closeTabsMatching,
      openItemTab,
      handleClose,
    ],
  );

  const handleSelectWorld = useCallback(
    (worldId: string, worldName: string) => {
      if (!currentWorldId) {
        linkWorld(worldId);
        return;
      }
      // Access to a world is derived from the game link, so swapping really
      // does take the current world away from everyone in this game.
      confirm({
        title: t("worlds.link.change-world", "Change World"),
        description: t(
          "worlds.link.change-world-confirmation",
          'Link "{{worldName}}" to this game instead? Everyone in this game will lose access to the world currently linked here.',
          { worldName },
        ),
        confirmationText: t("worlds.link.change-world", "Change World"),
      })
        .then((result) => {
          if (result?.confirmed) {
            linkWorld(worldId);
          }
        })
        .catch(() => {});
    },
    [confirm, t, currentWorldId, linkWorld],
  );

  const hasEligibleWorlds = eligibleWorlds.length > 0;
  // With nothing to pick from, the list would be an empty panel in front of
  // the only useful action.
  const showCreate =
    mode === "create" || (!worldsLoading && !hasEligibleWorlds);

  const title = showCreate
    ? t("worlds.link.create-world-title", "Create a World")
    : currentWorldId
      ? t("worlds.link.change-world", "Change World")
      : t("worlds.link.link-world-title", "Link a World");

  return (
    <Dialog open={open} onClose={handleClose} size="md">
      <DialogHeader title={title} />
      <DialogBody>
        <Stack gap="4">
          {/* World fields follow the rules in play, so this can change which
              oracles they roll. */}
          <WorldOracleChangeWarning />
          {showCreate ? (
            <CreateWorldForm
              creationGame={game ?? undefined}
              onCreated={linkWorld}
              onCancel={hasEligibleWorlds ? () => setMode("link") : handleClose}
            />
          ) : worldsLoading ? (
            <Progress
              label={t("worlds.link.loading-worlds", "Loading worlds")}
            />
          ) : (
            // Existing worlds and the create action share one panel:
            // picking an existing world and making a new one are the same
            // intent, so hiding one of them behind a dialog action makes it
            // read as an afterthought.
            <Stack gap="3">
              <Text variant="bodySm" color="muted">
                {t("worlds.link.add-existing-world", "Add an existing world")}
              </Text>
              <Stack as="ul" gap="2" margin="0" padding="0" listStyle="none">
                {eligibleWorlds.map(([worldId, world]) => (
                  <Card key={worldId} padding="sm" render={<li />}>
                    <CardActionArea
                      disabled={linkingWorldId !== null}
                      onClick={() => handleSelectWorld(worldId, world.name)}
                    >
                      <HStack gap="3">
                        <Box as="span" display="inline-flex" color="fg.muted">
                          <GlobeIcon aria-hidden size={20} />
                        </Box>
                        <Box as="span">
                          <Text as="span" css={{ display: "block" }}>
                            {world.name}
                          </Text>
                          <Text
                            as="span"
                            variant="caption"
                            color="muted"
                            css={{ display: "block" }}
                          >
                            {world.settingKey
                              ? getWorldSettingLabel(world.settingKey)
                              : t("worlds.link.no-setting", "No setting")}
                          </Text>
                        </Box>
                      </HStack>
                    </CardActionArea>
                  </Card>
                ))}
              </Stack>
              <Divider>{t("common.or", "OR")}</Divider>
              <Flex justify="center">
                <Button
                  variant="primary"
                  disabled={linkingWorldId !== null}
                  onClick={() => setMode("create")}
                >
                  {t("worlds.link.create-new-world", "Create a new World")}
                </Button>
              </Flex>
            </Stack>
          )}
        </Stack>
      </DialogBody>
      {/* Create mode carries its own Cancel inside CreateWorldForm, so this
          would be a second one sitting right beneath it. */}
      {!showCreate && (
        <DialogActions>
          <Button variant="ghost" onClick={handleClose}>
            {t("common.cancel", "Cancel")}
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
}
