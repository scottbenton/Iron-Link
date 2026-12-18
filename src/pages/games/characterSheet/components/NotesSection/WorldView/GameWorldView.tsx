import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";

import { WorldOracleChangeWarning } from "components/worlds/WorldOracleChangeWarning";
import { WorldPanel } from "components/worlds/WorldPanel";
import { WorldSettingsSection } from "components/worlds/WorldSettingsSection";
import type { WorldBreadcrumb } from "components/worlds/worldBreadcrumb";
import type {
  WorldNavigation,
  WorldView,
} from "components/worlds/worldNavigation";

import { Button } from "ui/components/Button";
import { useConfirm } from "ui/components/ConfirmDialog";
import { ArrowsLeftRightIcon, LinkBreakIcon } from "ui/icons";
import { EmptyState } from "ui/layout/EmptyState";
import { Flex, Stack } from "ui/primitives";
import { flowsWhileTextEditing } from "ui/styles/textEditing";

import { getNotesItemLinkProps } from "pages/games/gamePageLayout/hooks/notesDestination";
import { useGameId } from "pages/games/gamePageLayout/hooks/useGameId";

import { useUID } from "stores/auth.store";
import { GamePermission, useGameStore } from "stores/game.store";
import { getPlayerNotesFolder, useNotesStore } from "stores/notes.store";
import { useWorldStore } from "stores/world.store";

import { useGameWorldId } from "../hooks/useGameWorld";
import { LinkWorldDialog } from "./LinkWorldDialog";

export interface GameWorldViewProps {
  worldId: string;
  worldView?: WorldView;
}

// The in-game surface for a linked world: the shared WorldPanel plus the
// actions that only make sense from inside a game. The subscription is owned
// higher up (see useListenToGameWorld), so the panel does not open its own.
export function GameWorldView(props: GameWorldViewProps) {
  const { worldId, worldView = { type: "world" } } = props;

  const { t } = useTranslation();
  const confirm = useConfirm();
  const gameId = useGameId();
  const location = useLocation();
  const uid = useUID();
  const openItemTab = useNotesStore((store) => store.openItemTab);
  const rootFolder = useNotesStore((store) =>
    uid ? getPlayerNotesFolder(uid, store.folderState.folders) : undefined,
  );
  const navigation: WorldNavigation = {
    view: worldView,
    navigate: (view) =>
      openItemTab({ type: "world", id: worldId, worldView: view }),
    getLinkProps: (view) =>
      getNotesItemLinkProps(
        location.pathname,
        new URLSearchParams(location.search),
        { type: "world", itemId: worldId, worldView: view },
        (item, background) =>
          openItemTab({
            type: item.type,
            id: item.itemId,
            worldView: item.worldView,
            replaceCurrent: !background,
            openInBackground: background,
          }),
      ),
  };
  const rootBreadcrumb: WorldBreadcrumb | undefined = rootFolder
    ? {
        key: rootFolder.id,
        label: t("notes.user-folder", "Notes"),
        linkProps: getNotesItemLinkProps(
          location.pathname,
          new URLSearchParams(location.search),
          { type: "folder", itemId: rootFolder.id },
          (item, background) =>
            openItemTab({
              type: item.type,
              id: item.itemId,
              replaceCurrent: !background,
              openInBackground: background,
            }),
        ),
      }
    : undefined;

  const isGuide = useGameStore(
    (store) => store.gamePermissions === GamePermission.Guide,
  );
  const gameWorldId = useGameWorldId();
  const closeTabsMatching = useNotesStore((store) => store.closeTabsMatching);
  const unlinkGameFromWorld = useWorldStore(
    (store) => store.unlinkGameFromWorld,
  );

  const [unlinking, setUnlinking] = useState(false);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);

  const handleUnlink = useCallback(() => {
    // Unlinking never deletes the world; it only removes this game's access.
    confirm({
      title: t("worlds.game.unlink-world", "Unlink World"),
      description: (
        <Stack gap="4">
          <span>
            {t(
              "worlds.game.unlink-world-confirmation",
              "Unlink this world from the game? The world itself is not deleted, but everyone in this game will lose access to it.",
            )}
          </span>
          {/* World fields follow the rules in play, so this can change which
            oracles they roll. */}
          <WorldOracleChangeWarning />
        </Stack>
      ),
      confirmationText: t("worlds.game.unlink-world", "Unlink World"),
    })
      .then((result) => {
        if (!result?.confirmed) {
          return;
        }
        setUnlinking(true);
        unlinkGameFromWorld(gameId)
          .then(() => {
            closeTabsMatching("world", worldId);
          })
          .catch(() => {
            setUnlinking(false);
          });
      })
      .catch(() => {});
  }, [confirm, t, gameId, worldId, closeTabsMatching, unlinkGameFromWorld]);

  // The tab can outlive the link if another guide swaps or unlinks the world
  // while this tab is open; the world store then holds a different world.
  if (gameWorldId !== worldId) {
    return (
      <EmptyState
        title={t("worlds.game.world-unlinked-title", "World Unlinked")}
        message={t(
          "worlds.game.world-unlinked",
          "This world is no longer linked to this game.",
        )}
        css={{ marginBlockStart: "8" }}
      />
    );
  }

  return (
    <Flex
      direction="column"
      flexGrow="1"
      minHeight="0"
      css={flowsWhileTextEditing}
    >
      <WorldPanel
        worldId={worldId}
        manageSubscription={false}
        navigation={navigation}
        rootBreadcrumb={rootBreadcrumb}
        layout="embedded"
        onWorldDeleted={() => closeTabsMatching("world", worldId)}
        additionalSettings={
          isGuide ? (
            <WorldSettingsSection
              title={t("worlds.game.connection", "Game connection")}
              description={t(
                "worlds.game.connection-help",
                "Choose which world this game uses, or unlink it. The world itself is kept.",
              )}
            >
              <Flex gap="2" wrap="wrap">
                <Button
                  startIcon={<ArrowsLeftRightIcon />}
                  disabled={unlinking}
                  onClick={() => setLinkDialogOpen(true)}
                >
                  {t("worlds.game.change-world", "Change World")}
                </Button>
                <Button
                  startIcon={<LinkBreakIcon />}
                  disabled={unlinking}
                  onClick={handleUnlink}
                >
                  {t("worlds.game.unlink-world", "Unlink World")}
                </Button>
              </Flex>
            </WorldSettingsSection>
          ) : undefined
        }
      />
      {/* Mounted only while open: the dialog loads the user's worlds on mount. */}
      {linkDialogOpen && (
        <LinkWorldDialog open onClose={() => setLinkDialogOpen(false)} />
      )}
    </Flex>
  );
}
