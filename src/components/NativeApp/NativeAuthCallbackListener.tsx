import { getCurrent, onOpenUrl } from "@tauri-apps/plugin-deep-link";
import { useEffect } from "react";
import { useNavigate } from "react-router";

import { pathConfig } from "pages/pathConfig";

import { useAuthStore } from "stores/auth.store";

import { getErrorMessage } from "lib/getErrorMessage";
import { parseNativeOAuthCallback } from "lib/nativeOAuth.lib";

// A launch URL is reported again by getCurrent until another link opens the
// app, so each code is exchanged once.
const handledCodes = new Set<string>();

/**
 * Finishes OAuth sign ins that come back to the native app through the
 * `iron-link://auth` deep link, then lands on the auth page, which moves a
 * signed in user on to their continuePath or shows the provider's error.
 */
export default function NativeAuthCallbackListener() {
  const navigate = useNavigate();
  const completeNativeOAuth = useAuthStore(
    (store) => store.completeNativeOAuth,
  );

  useEffect(() => {
    let cancelled = false;
    let unlisten: (() => void) | undefined;

    const handleUrls = (urls: string[] | null) => {
      urls?.forEach((url) => {
        const callback = parseNativeOAuthCallback(url, window.location.origin);
        if (!callback || cancelled) {
          return;
        }
        if (callback.kind === "error") {
          navigate({ pathname: pathConfig.auth, search: callback.search });
          return;
        }
        if (handledCodes.has(callback.code)) {
          return;
        }
        handledCodes.add(callback.code);
        completeNativeOAuth(callback.code)
          .then(() => {
            navigate({ pathname: pathConfig.auth, search: callback.search });
          })
          .catch((e) => {
            const search = new URLSearchParams(callback.search);
            search.set("error", "server_error");
            const message = getErrorMessage(e, "");
            if (message) {
              search.set("error_description", message);
            }
            navigate({
              pathname: pathConfig.auth,
              search: `?${search.toString()}`,
            });
          });
      });
    };

    getCurrent().then(handleUrls).catch(console.error);
    onOpenUrl(handleUrls)
      .then((stop) => {
        if (cancelled) {
          stop();
        } else {
          unlisten = stop;
        }
      })
      .catch(console.error);

    return () => {
      cancelled = true;
      unlisten?.();
    };
  }, [navigate, completeNativeOAuth]);

  return null;
}
