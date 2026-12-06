import { LinearProgress, useMediaQuery, useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Outlet, useLocation } from "react-router";

import { ErrorBoundary } from "components/ErrorBoundary";
import { PageContent, PageHeader } from "components/Layout";
import { EmptyState } from "components/Layout/EmptyState";

import { useCharacterIdOptional } from "pages/games/characterSheet/hooks/useCharacterId";
import { GameNavBar } from "pages/games/gamePageLayout/GameNavBar";
import { MobileTabs } from "pages/games/gamePageLayout/MobileTabs";
import { SidebarLayout } from "pages/games/gamePageLayout/SidebarLayout";
import { GameTabs } from "pages/games/gamePageLayout/components/GameTabs";
import { UnknownRulesPackagesAlert } from "pages/games/gamePageLayout/components/UnknownRulesPackagesAlert";
import { useSyncGame } from "pages/games/gamePageLayout/hooks/useSyncGame";
import { useSyncColorScheme } from "pages/games/hooks/useSyncColorScheme";

import { useDocumentTitle } from "hooks/useDocumentTitle";

import { useDataswornTreeStore } from "stores/dataswornTree.store";
import { useGameStore, useGameUnknownRulesPackages } from "stores/game.store";
import { useGameCharacter } from "stores/gameCharacters.store";
import { useRulesPackageRegistry } from "stores/rulesPackageRegistry";
import { useSyncSecondScreenSettingsIfActive } from "stores/secondScreen.store";

import { useGameKeybinds } from "./hooks/useGameKeybinds";
import { useSyncOpenNoteItem } from "./hooks/useSyncOpenNoteItem";

export default function GameLayout() {
  const { t } = useTranslation();

  useGameKeybinds();
  useSyncGame();
  useSyncColorScheme();
  useSyncSecondScreenSettingsIfActive();
  useSyncOpenNoteItem();

  const characterId = useCharacterIdOptional();

  const hasGame = useGameStore((state) => !!state.game);
  const error = useGameStore((state) => state.error);
  const rulesPackageLoadError = useDataswornTreeStore(
    (store) => store.rulesError,
  );
  const registry = useRulesPackageRegistry();
  const unknownActiveRulesetIds =
    useGameUnknownRulesPackages().rulesetIds.join(", ");
  const hasKnownActiveRuleset = useGameStore((state) =>
    Object.entries(state.game?.rulesets ?? {}).some(
      ([rulesetId, isActive]) => isActive && !!registry.rulesets[rulesetId],
    ),
  );

  const { pathname } = useLocation();

  const isOnCharacterCreatePage =
    pathname.match(/\/games\/[^/]*\/create[/]?$/i) !== null;

  const isOnOverviewPage = !isOnCharacterCreatePage && !characterId;

  const gameName = useGameStore((state) => state.game?.name);
  const characterName = useGameCharacter((character) => character?.name);
  let documentTitle: string | undefined = gameName;
  if (gameName && isOnCharacterCreatePage) {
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

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [openMobileTab, setOpenMobileTab] = useState(MobileTabs.Outlet);

  useEffect(() => {
    setOpenMobileTab(MobileTabs.Outlet);
  }, [isOnOverviewPage, characterId]);

  if (!hasGame && !error && !rulesPackageLoadError) {
    return <LinearProgress />;
  }

  if (error) {
    return (
      <EmptyState message={t("game.load-failure", "Failed to load game.")} />
    );
  }

  if (rulesPackageLoadError) {
    return (
      <EmptyState
        message={t("game.rules-load-failure", "Failed to load rules package.")}
      />
    );
  }

  // A game whose only rulesets come from a newer build has no rules to show.
  if (hasGame && !hasKnownActiveRuleset && unknownActiveRulesetIds) {
    return (
      <EmptyState
        message={t(
          "game.unknown-ruleset",
          "This game uses a ruleset this version of Iron Link doesn't support: {{rulesets}}.",
          { rulesets: unknownActiveRulesetIds },
        )}
      />
    );
  }

  if (isOnCharacterCreatePage) {
    return (
      <>
        <GameNavBar
          tab={openMobileTab}
          setTab={setOpenMobileTab}
          isOnCreatePage
          isOnOverviewPage={false}
        />
        {!isMobile && (
          <PageHeader
            maxWidth={"md"}
            disablePadding
            sx={(theme) => ({
              borderBottom: `1px solid ${theme.palette.divider}`,
            })}
          >
            <GameTabs />
          </PageHeader>
        )}
        <UnknownRulesPackagesAlert />
        <PageContent viewHeight={"min-full"} maxWidth={"md"}>
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </PageContent>
      </>
    );
  }

  return (
    <>
      <GameNavBar
        tab={openMobileTab}
        setTab={setOpenMobileTab}
        isOnOverviewPage={isOnOverviewPage}
        isOnCreatePage={isOnCharacterCreatePage}
      />
      {!isMobile && (
        <PageHeader
          maxWidth={isOnCharacterCreatePage ? "md" : undefined}
          disablePadding
          sx={(theme) => ({
            borderBottom: `1px solid ${theme.palette.divider}`,
          })}
        >
          <GameTabs />
        </PageHeader>
      )}
      <UnknownRulesPackagesAlert />
      <PageContent
        disablePadding={!isOnCharacterCreatePage || isMobile}
        viewHeight={isOnCharacterCreatePage ? "min-full" : "max-full"}
        maxWidth={isOnCharacterCreatePage ? "md" : undefined}
      >
        <ErrorBoundary>
          <SidebarLayout currentOpenTab={openMobileTab} />
        </ErrorBoundary>
      </PageContent>
    </>
  );
}
