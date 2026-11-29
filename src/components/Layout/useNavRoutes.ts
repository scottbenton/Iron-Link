import { AuthStatus, useAuthStatus } from "stores/auth.store";

import {
  NavRouteConfig,
  authenticatedNavRoutes,
  unauthenticatedNavRoutes,
} from "./navRoutes";

// The nav routes for the current auth status.
//
// Routes are deliberately not filtered by advanced feature toggles. A route
// hidden from the nav is indistinguishable from one that does not exist, so a
// gated page renders its own coming-soon state instead.
export function useNavRoutes(): NavRouteConfig[] {
  const authStatus = useAuthStatus();

  return authStatus === AuthStatus.Authenticated
    ? authenticatedNavRoutes
    : unauthenticatedNavRoutes;
}
