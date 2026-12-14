import { useTranslation } from "react-i18next";
import { Navigate, Outlet } from "react-router";

import { ErrorBoundary } from "components/ErrorBoundary";
import { useFillShell } from "components/Layout/useFillShell";

import { Progress } from "ui/components/Progress";
import { EmptyState, GameBanner, GamePageFrame, PageContent } from "ui/layout";

import { useCharacterIdOptional } from "pages/games/characterSheet/hooks/useCharacterId";
import { GameSettings } from "pages/games/gamePageLayout/GameSettings";
import { FirstOpenLayoutPrompt } from "pages/games/gamePageLayout/components/FirstOpenLayoutPrompt";
import { GamePageNavBar } from "pages/games/gamePageLayout/components/GamePageNavBar";
import { GameTabs } from "pages/games/gamePageLayout/components/GameTabs";
import { NotesFirstColumns } from "pages/games/gamePageLayout/components/NotesFirstColumns";
import { PhoneGamePage } from "pages/games/gamePageLayout/components/PhoneGamePage";
import { SheetFirstColumns } from "pages/games/gamePageLayout/components/SheetFirstColumns";
import { UnknownRulesPackagesAlert } from "pages/games/gamePageLayout/components/UnknownRulesPackagesAlert";
import { useSyncGame } from "pages/games/gamePageLayout/hooks/useSyncGame";
import { useSyncColorScheme } from "pages/games/hooks/useSyncColorScheme";
import { pathConfig } from "pages/pathConfig";

import { useRulesPackageRegistry } from "hooks/datasworn/useRulesPackageRegistry";
import { useDocumentTitle } from "hooks/useDocumentTitle";

import { useDataswornTreeStore } from "stores/dataswornTree.store";
import { useGameStore, useGameUnknownRulesPackages } from "stores/game.store";
import {
  useGameCharacter,
  useGameCharactersStore,
} from "stores/gameCharacters.store";
import { useSyncSecondScreenSettingsIfActive } from "stores/secondScreen.store";

import { getUnknownRulesPackageIds } from "data/rulesPackageRegistry";

import { useGameId } from "./hooks/useGameId";
import { useGameKeybinds } from "./hooks/useGameKeybinds";
import { useGamePageTier } from "./hooks/useGamePageTier";
import { useHasGameOverview } from "./hooks/useHasGameOverview";
import { useIsBlockLayoutPage } from "./hooks/useIsBlockLayoutPage";
import { useIsOnCharacterCreatePage } from "./hooks/useIsOnCharacterCreatePage";
import { useSortedGameCharacters } from "./hooks/useSortedGameCharacters";
import { useSyncOpenNoteItem } from "./hooks/useSyncOpenNoteItem";

export default function GameLayout() {
  const { t } = useTranslation();

  useGameKeybinds();
  useSyncGame();
  useSyncColorScheme();
  useSyncSecondScreenSettingsIfActive();
  useSyncOpenNoteItem();

  const characterId = useCharacterIdOptional();
  const isOnCreatePage = useIsOnCharacterCreatePage();
  const gameId = useGameId();
  const hasOverview = useHasGameOverview();
  const areCharactersLoading = useGameCharactersStore((store) => store.loading);
  const firstCharacterId = useSortedGameCharacters()[0]?.id;
  const tier = useGamePageTier();
  const phone = tier === "phone";
  const blockLayoutPage = useIsBlockLayoutPage();

  const hasGame = useGameStore((state) => !!state.game);
  const error = useGameStore((state) => state.error);
  const rulesPackageLoadError = useDataswornTreeStore(
    (store) => store.rulesError,
  );
  const registry = useRulesPackageRegistry();
  const unknownPackages = useGameUnknownRulesPackages();
  const hasKnownActiveRuleset = useGameStore((state) =>
    Object.entries(state.game?.rulesets ?? {}).some(
      ([rulesetId, isActive]) => isActive && !!registry.rulesets[rulesetId],
    ),
  );

  const gameName = useGameStore((state) => state.game?.name);
  const characterName = useGameCharacter((character) => character?.name);
  let documentTitle: string | undefined = gameName;
  if (gameName && isOnCreatePage) {
    documentTitle = t(
      "game.document-title.add-character",
      "Add Character | {{gameName}}",
      { gameName },
    );
  } else if (gameName && characterId) {
    documentTitle = characterName
      ? t("game.document-title.character", "{{characterName}} | {{gameName}}", {
          characterName,
          gameName,
        })
      : undefined;
  }
  useDocumentTitle(documentTitle);

  const ready = hasGame && !error && !rulesPackageLoadError;
  // Character creation is a page that scrolls; the rest keeps its columns
  // in view, each scrolling on its own. A phone's page decides for itself.
  useFillShell(ready && !isOnCreatePage && !phone);

  if (!hasGame && !error && !rulesPackageLoadError) {
    return <Progress />;
  }

  if (error) {
    return (
      <EmptyState
        title={t("game.load-failure", "Failed to load game.")}
        titleAs="h1"
      />
    );
  }

  if (rulesPackageLoadError) {
    return (
      <EmptyState
        title={t("game.rules-load-failure", "Failed to load rules package.")}
        titleAs="h1"
      />
    );
  }

  // A game whose only rulesets come from a newer build has no rules to show.
  if (!hasKnownActiveRuleset && unknownPackages.rulesetIds.length > 0) {
    return (
      <EmptyState
        title={t(
          "game.unknown-ruleset",
          "This game uses a ruleset this version of Iron Link doesn't support: {{rulesets}}.",
          { rulesets: unknownPackages.rulesetIds.join(", ") },
        )}
        titleAs="h1"
      />
    );
  }

  const unknownPackageIds = getUnknownRulesPackageIds(unknownPackages);
  const unknownPackagesAlert = unknownPackageIds.length > 0 && (
    <UnknownRulesPackagesAlert packageIds={unknownPackageIds} />
  );

  // A solo game has no overview: the game's own address opens its first
  // character, or Add Character when it has none. Game cards, the back
  // button and deleting a character all lead here.
  if (!hasOverview && !characterId && !isOnCreatePage) {
    if (areCharactersLoading) {
      return <Progress />;
    }
    return (
      <Navigate
        replace
        to={
          firstCharacterId
            ? pathConfig.gameCharacter(gameId, firstCharacterId)
            : pathConfig.gameCharacterCreate(gameId)
        }
      />
    );
  }

  if (isOnCreatePage) {
    return (
      <>
        <GamePageNavBar phone={phone} />
        <GameSettings />
        {unknownPackagesAlert && (
          <GameBanner>{unknownPackagesAlert}</GameBanner>
        )}
        <GamePageFrame tabs={!phone && <GameTabs />}>
          <PageContent maxWidth="md">
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </PageContent>
        </GamePageFrame>
      </>
    );
  }

  return (
    <>
      <GamePageNavBar phone={phone} />
      <GameSettings />
      {phone ? (
        <PhoneGamePage
          onCharacter={!!characterId}
          pageKey={characterId ?? "overview"}
          banner={
            unknownPackagesAlert && (
              <GameBanner>{unknownPackagesAlert}</GameBanner>
            )
          }
        />
      ) : blockLayoutPage ? (
        <NotesFirstColumns
          tier={tier}
          onCharacter={!!characterId}
          tabs={<GameTabs />}
          banner={unknownPackagesAlert || undefined}
        />
      ) : (
        <SheetFirstColumns
          tier={tier}
          onCharacter={!!characterId}
          tabs={<GameTabs />}
          banner={unknownPackagesAlert || undefined}
        />
      )}
      {!phone && <FirstOpenLayoutPrompt />}
    </>
  );
}
