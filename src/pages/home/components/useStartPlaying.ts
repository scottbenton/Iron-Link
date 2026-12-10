import { useTranslation } from "react-i18next";

import { pathConfig } from "pages/pathConfig";

import { AuthStatus, useAuthStatus } from "stores/auth.store";

/**
 * The page's main ask: Start Playing, which leads to sign in, or the way
 * back to their games for someone already signed in.
 */
export function useStartPlaying() {
  const { t } = useTranslation();
  const signedIn = useAuthStatus() === AuthStatus.Authenticated;
  return signedIn
    ? {
        href: pathConfig.gameSelect,
        label: t("home.go-to-games", "Go to Your Games"),
      }
    : {
        href: pathConfig.auth,
        label: t("home.start-playing", "Start Playing"),
      };
}
