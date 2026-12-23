import { getSafeContinuePath } from "./continuePath.lib";

/** The URL scheme the native app registers for deep links. */
export const NATIVE_APP_SCHEME = "iron-link";

/**
 * The URL the OAuth provider sends the native app back to. The system browser
 * opens it, which hands it to the app through the deep link plugin.
 */
export const NATIVE_OAUTH_CALLBACK_URL = `${NATIVE_APP_SCHEME}://auth`;

const CONTINUE_PATH_PARAM = "continuePath";

/**
 * Builds the native OAuth callback URL, carrying over the in-app
 * `continuePath` from the current URL when it is a safe same-origin path.
 */
export function buildNativeOAuthRedirectUrl(
  origin: string,
  currentSearch: string,
): string {
  const redirectUrl = new URL(NATIVE_OAUTH_CALLBACK_URL);
  const continuePath = getSafeContinuePath(
    new URLSearchParams(currentSearch).get(CONTINUE_PATH_PARAM),
    origin,
  );
  if (continuePath) {
    redirectUrl.searchParams.set(CONTINUE_PATH_PARAM, continuePath);
  }
  return redirectUrl.toString();
}

export type NativeOAuthCallback =
  | {
      /** The provider signed the user in; exchange the code for a session. */
      kind: "code";
      code: string;
      /** The auth page search to land on: "?continuePath=..." or empty. */
      search: string;
    }
  | {
      /** The provider reported an error, kept in `search` for the auth page. */
      kind: "error";
      search: string;
    };

/**
 * Reads a deep link the native app was opened with. Returns null for any URL
 * that isn't the OAuth callback, so other deep links are left alone.
 *
 * Supabase sends the PKCE `code`, or `error`, `error_code` and
 * `error_description`, in the query string; errors can also arrive in the
 * hash. The result's `search` only ever carries a safe `continuePath` and the
 * error params, which the auth page already knows how to show.
 */
export function parseNativeOAuthCallback(
  url: string,
  origin: string,
): NativeOAuthCallback | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (
    parsed.protocol !== `${NATIVE_APP_SCHEME}:` ||
    parsed.host !== "auth" ||
    (parsed.pathname !== "" && parsed.pathname !== "/")
  ) {
    return null;
  }

  const query = parsed.searchParams;
  const hash = new URLSearchParams(parsed.hash.replace(/^#/, ""));
  const result = new URLSearchParams();

  const continuePath = getSafeContinuePath(
    query.get(CONTINUE_PATH_PARAM),
    origin,
  );
  if (continuePath) {
    result.set(CONTINUE_PATH_PARAM, continuePath);
  }

  const errorParams = ["error", "error_code", "error_description"] as const;
  const errorSource = errorParams.some((key) => query.has(key))
    ? query
    : errorParams.some((key) => hash.has(key))
      ? hash
      : null;
  if (errorSource) {
    errorParams.forEach((key) => {
      const value = errorSource.get(key);
      if (value) {
        result.set(key, value);
      }
    });
    return { kind: "error", search: `?${result.toString()}` };
  }

  const code = query.get("code");
  if (!code) {
    return null;
  }

  const search = result.toString();
  return { kind: "code", code, search: search ? `?${search}` : "" };
}
