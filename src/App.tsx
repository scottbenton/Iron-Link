import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router";

import { BaseLayout } from "components/Layout/BaseLayout";
import { DefaultLayout } from "components/Layout/DefaultLayout";

import { Progress } from "ui/components/Progress";

import { Page404 } from "pages/404Page/404Page";
import { ErrorRoute } from "pages/ErrorRoute";

import { useCheckAdminStatus } from "stores/admin.store";
import { useLoadAppTheme } from "stores/appTheme.store";
import { useListenToAuth } from "stores/auth.store";

import { isNativeApp } from "lib/nativeApp.lib";

const HomePage = lazy(() => import("./pages/home/HomePage"));
const GameSelectPage = lazy(
  () => import("./pages/games/selectPage/GameSelectPage"),
);
const GameCreatePage = lazy(
  () => import("./pages/games/create/CreateGamePage"),
);
const WorldSelectPage = lazy(() => import("./pages/worlds/WorldSelectPage"));
const WorldCreatePage = lazy(
  () => import("./pages/worlds/create/CreateWorldPage"),
);
const WorldPage = lazy(() => import("./pages/worlds/WorldPage"));
const HomebrewSelectPage = lazy(
  () => import("./pages/homebrew/HomebrewSelectPage"),
);
const AuthPage = lazy(() => import("./pages/auth/AuthPage"));
const GameJoinPage = lazy(() => import("./pages/gameJoin/GameJoinPage"));
const ReferencePage = lazy(() => import("./pages/reference/ReferencePage"));
const PrivacyPolicyPage = lazy(
  () => import("./pages/privacy/PrivacyPolicyPage"),
);

const GameLayout = lazy(
  () => import("./pages/games/gamePageLayout/GameLayout"),
);
const GameOverviewPage = lazy(
  () => import("./pages/games/overviewSheet/GameOverviewSheet"),
);
const GameCharacterSheetPage = lazy(
  () => import("./pages/games/characterSheet/CharacterSheetPage"),
);
const GameCharacterCreatePage = lazy(
  () => import("./pages/games/addCharacter/AddCharacter"),
);

const NativeAuthCallbackListener = lazy(
  () => import("./components/NativeApp/NativeAuthCallbackListener"),
);

const GameSecondScreenPage = lazy(
  () => import("./pages/games/secondScreenPage/SecondScreenPage"),
);

export function App() {
  useListenToAuth();
  useCheckAdminStatus();
  useLoadAppTheme();

  return (
    <>
      {isNativeApp() && (
        <Suspense>
          <NativeAuthCallbackListener />
        </Suspense>
      )}
      <Suspense fallback={<Progress />}>
        <Routes>
          <Route ErrorBoundary={ErrorRoute}>
            <Route Component={BaseLayout}>
              {/* The home page places the navigation itself, over its hero. */}
              <Route index Component={HomePage} />
              <Route Component={DefaultLayout}>
                <Route path="/games" Component={GameSelectPage} />
                <Route path="/games/create" Component={GameCreatePage} />
                <Route path="/join/:inviteKey" Component={GameJoinPage} />
                <Route path="/worlds" Component={WorldSelectPage} />
                <Route path="/worlds/create" Component={WorldCreatePage} />
                {/* Every world destination; WorldPage parses the rest. */}
                <Route path="/worlds/:worldId/*" Component={WorldPage} />
                <Route path="/homebrew" Component={HomebrewSelectPage} />
                <Route path="/auth" Component={AuthPage} />
                <Route path="/privacy" Component={PrivacyPolicyPage} />
                <Route path="/reference/*" Component={ReferencePage} />
                <Route path="*" Component={Page404} />
              </Route>
              <Route Component={GameLayout} path="/games/:gameId">
                <Route index Component={GameOverviewPage} />
                <Route
                  path="c/:characterId"
                  Component={GameCharacterSheetPage}
                />
                <Route path="create" Component={GameCharacterCreatePage} />
              </Route>
            </Route>
            <Route
              Component={GameSecondScreenPage}
              path="/games/:gameId/display"
            />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
