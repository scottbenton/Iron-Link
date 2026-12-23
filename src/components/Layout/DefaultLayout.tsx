import { Outlet } from "react-router";

import { ErrorBoundary } from "components/ErrorBoundary";

import { AuthStatus, useAuthStatus } from "stores/auth.store";

import { AppNavBar } from "./AppNavBar";
import { SignedOutNavBar } from "./SignedOutNav";

/**
 * A page under the app's navigation: the phone's nav bar for someone signed
 * in (wide screens show the rail), and the signed-out bar for everyone
 * else.
 */
export function DefaultLayout() {
  const signedIn = useAuthStatus() === AuthStatus.Authenticated;

  return (
    <>
      {signedIn ? <AppNavBar /> : <SignedOutNavBar />}
      <ErrorBoundary>
        <Outlet />
      </ErrorBoundary>
    </>
  );
}
