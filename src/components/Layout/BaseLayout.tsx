import { useCallback, useState } from "react";
import { Outlet } from "react-router";

import { ErrorBoundary } from "components/ErrorBoundary";
import { LinkComponent } from "components/LinkComponent";
import { ReleaseNotes } from "components/ReleaseNotes";
import { RecentRolls } from "components/characters/rolls/RecentRolls";
import { DataswornDialog } from "components/datasworn/DataswornDialog";

import { LiveRegion } from "ui/components/Announcer";
import { Progress } from "ui/components/Progress";
import { AppShell, LinkComponentProvider, MAIN_CONTENT_ID } from "ui/layout";

import { AuthStatus, useAuthStatus } from "stores/auth.store";

import { AppNavRail } from "./AppNavRail";
import { LayoutPathListener } from "./LayoutPathListener";
import { ShellFillContext } from "./shellFillContext";
import {
  focusPageStart,
  useFocusPageOnNavigate,
} from "./useFocusPageOnNavigate";

export function BaseLayout() {
  const authStatus = useAuthStatus();
  useFocusPageOnNavigate(MAIN_CONTENT_ID);

  // How many mounted pages want the shell to fill the screen.
  const [fillRequests, setFillRequests] = useState(0);
  const requestFill = useCallback(() => {
    setFillRequests((count) => count + 1);
    return () => setFillRequests((count) => count - 1);
  }, []);

  if (authStatus === AuthStatus.Loading) {
    return <Progress />;
  }

  return (
    <>
      <LinkComponentProvider linkComponent={LinkComponent}>
        <RecentRolls>
          <LiveRegion id={"live-region"} />
          <LayoutPathListener />
          <ShellFillContext.Provider value={requestFill}>
            <AppShell
              // The rail is for people who are signed in. Everyone else
              // navigates from the top bar their page shows.
              rail={
                authStatus === AuthStatus.Authenticated ? (
                  <AppNavRail />
                ) : undefined
              }
              fill={fillRequests > 0}
              // The page's heading, as after navigation, so the skip link
              // also passes a top bar drawn inside main.
              onSkip={(main) => {
                focusPageStart(main);
                (
                  document.activeElement as HTMLElement | null
                )?.scrollIntoView?.({ block: "start" });
              }}
            >
              <ErrorBoundary>
                <Outlet />
              </ErrorBoundary>
            </AppShell>
          </ShellFillContext.Provider>
          <DataswornDialog />
          {authStatus === AuthStatus.Authenticated && <ReleaseNotes />}
        </RecentRolls>
      </LinkComponentProvider>
    </>
  );
}
