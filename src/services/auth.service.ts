import { pathConfig } from "pages/pathConfig";

import { isNativeApp } from "lib/nativeApp.lib";
import { buildNativeOAuthRedirectUrl } from "lib/nativeOAuth.lib";
import { buildOAuthRedirectUrl } from "lib/oauthRedirect.lib";
import { supabase } from "lib/supabase.lib";

import { AnalyticsService } from "./analytics.service";

export type OAuthProvider = "google" | "discord";

export class AuthService {
  public static listenToAuthState(
    onUserFound: (userId: string, accessToken: string) => void,
    onUserNotFound: () => void,
  ): () => void {
    const result = supabase.auth.onAuthStateChange((event, session) => {
      AnalyticsService.setIdentity(
        session?.user.id ?? null,
        session?.user.created_at,
      );
      if (event === "SIGNED_IN" && session) {
        AnalyticsService.logAccountCreatedIfNew(
          session.user.id,
          session.user.created_at,
        );
      }
      if (session) {
        onUserFound(session.user.id, session.access_token);
      } else {
        onUserNotFound();
      }
    });
    return () => result.data.subscription.unsubscribe();
  }
  public static async sendOTPCodeToEmail(email: string): Promise<void> {
    try {
      const result = await supabase.auth.signInWithOtp({
        email,
      });
      if (result.error) {
        throw result.error;
      }
    } catch (e) {
      console.error(e);
      throw e;
    }
    // Send OTP code to email
  }
  public static async verifyOTPCode(
    email: string,
    otpCode: string,
  ): Promise<void> {
    // Verify OTP code
    try {
      const result = await supabase.auth.verifyOtp({
        email,
        token: otpCode,
        type: "email",
      });
      if (result.error) {
        throw result.error;
      }
    } catch (e) {
      console.error(e);
      throw e;
    }
  }

  /**
   * Starts an OAuth sign in. On the web the browser is redirected to the
   * provider, which sends the user back to the auth page on this origin,
   * keeping the in-app continuePath so they land where they were headed.
   */
  public static async signInWithOAuth(provider: OAuthProvider): Promise<void> {
    if (isNativeApp()) {
      return AuthService.signInWithOAuthInSystemBrowser(provider);
    }
    try {
      const result = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: buildOAuthRedirectUrl(
            window.location.origin,
            pathConfig.auth,
            window.location.search,
          ),
        },
      });
      if (result.error) {
        throw result.error;
      }
    } catch (e) {
      console.error(e);
      throw e;
    }
  }

  /**
   * The native app's OAuth sign in. Providers refuse to sign in inside an
   * embedded webview, so the provider's page opens in the system browser,
   * which hands the result back to the app through the `iron-link://auth`
   * deep link (see `completeNativeOAuth`). Resolves once the browser opens.
   */
  private static async signInWithOAuthInSystemBrowser(
    provider: OAuthProvider,
  ): Promise<void> {
    try {
      const result = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: buildNativeOAuthRedirectUrl(
            window.location.origin,
            window.location.search,
          ),
          skipBrowserRedirect: true,
        },
      });
      if (result.error) {
        throw result.error;
      }
      const { openUrl } = await import("@tauri-apps/plugin-opener");
      await openUrl(result.data.url);
    } catch (e) {
      console.error(e);
      throw e;
    }
  }

  /** Finishes a native OAuth sign in with the code from the deep link. */
  public static async completeNativeOAuth(code: string): Promise<void> {
    const result = await supabase.auth.exchangeCodeForSession(code);
    if (result.error) {
      console.error(result.error);
      throw result.error;
    }
  }

  /**
   * Resolves once supabase-js has finished checking the current URL for a
   * session or an auth redirect error, so callers can safely read and then
   * clean up the URL without racing the client's own detection.
   */
  public static async waitForInitialization(): Promise<void> {
    await supabase.auth.initialize();
  }

  public static async logout(): Promise<void> {
    try {
      const result = await supabase.auth.signOut();
      if (result.error) {
        console.error(result.error);
        throw result.error;
      }
      return;
    } catch (e) {
      console.error(e);
      throw e;
    }
  }
}
