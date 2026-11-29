import { Box, LinearProgress } from "@mui/material";
import { Outlet } from "react-router";

import { ErrorBoundary } from "components/ErrorBoundary";
import { ReleaseNotesDialog } from "components/ReleaseNotes";
import { RollSnackbarSection } from "components/characters/rolls/RollSnackbarSection";
import { DataswornDialog } from "components/datasworn/DataswornDialog";

import { AuthStatus, useAuthStatus } from "stores/auth.store";

import { LayoutPathListener } from "./LayoutPathListener";
import { LiveRegion } from "./LiveRegion";
import { NavRail } from "./NavRail";
import { MAIN_CONTENT_ID, SkipToContentButton } from "./SkipToContentButton";
import { DialogExtrasContext } from "./dialogExtrasContext";
import { useFocusPageOnNavigate } from "./useFocusPageOnNavigate";
import { useNavRoutes } from "./useNavRoutes";

export function BaseLayout() {
  const authStatus = useAuthStatus();
  const routes = useNavRoutes();
  useFocusPageOnNavigate(MAIN_CONTENT_ID);

  if (authStatus === AuthStatus.Loading) {
    return <LinearProgress />;
  }

  return (
    <DialogExtrasContext.Provider value={RollSnackbarSection}>
      <Box
        minHeight={"100vh"}
        display={"flex"}
        flexDirection={"column"}
        bgcolor="grey.950"
      >
        <Box
          display={"flex"}
          flexDirection={{ xs: "column", md: "row" }}
          flexGrow={1}
          position="relative"
        >
          <LiveRegion id={"live-region"} />
          <SkipToContentButton />
          <LayoutPathListener />
          <NavRail routes={routes} />
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              flexGrow: 1,
              minWidth: 0,
              "&:focus": { outline: "none" },
            }}
            component={"main"}
            id={MAIN_CONTENT_ID}
            // Lets Skip to Content move focus here, not just scroll, in Safari.
            tabIndex={-1}
          >
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </Box>
        </Box>
        <RollSnackbarSection isPage />
        <DataswornDialog />
        {authStatus === AuthStatus.Authenticated && <ReleaseNotesDialog />}
      </Box>
    </DialogExtrasContext.Provider>
  );
}
