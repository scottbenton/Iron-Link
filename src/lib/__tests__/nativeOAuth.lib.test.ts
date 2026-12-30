import { describe, expect, it } from "vitest";

import {
  buildNativeOAuthRedirectUrl,
  parseNativeOAuthCallback,
} from "../nativeOAuth.lib";

const ORIGIN = "http://tauri.localhost";

describe("buildNativeOAuthRedirectUrl", () => {
  it("returns the bare callback URL when there is no continuePath", () => {
    expect(buildNativeOAuthRedirectUrl(ORIGIN, "")).toBe("iron-link://auth");
  });

  it("carries a safe continuePath", () => {
    expect(
      buildNativeOAuthRedirectUrl(ORIGIN, "?continuePath=%2Fgames%2Fabc"),
    ).toBe("iron-link://auth?continuePath=%2Fgames%2Fabc");
  });

  it("drops an unsafe continuePath", () => {
    expect(
      buildNativeOAuthRedirectUrl(ORIGIN, "?continuePath=%2F%2Fevil.com"),
    ).toBe("iron-link://auth");
  });
});

describe("parseNativeOAuthCallback", () => {
  it("reads the code and keeps a safe continuePath", () => {
    expect(
      parseNativeOAuthCallback(
        "iron-link://auth?continuePath=%2Fgames&code=abc123",
        ORIGIN,
      ),
    ).toEqual({
      kind: "code",
      code: "abc123",
      continuePath: "/games",
    });
  });

  it("reads the code with no continuePath", () => {
    expect(
      parseNativeOAuthCallback("iron-link://auth?code=abc", ORIGIN),
    ).toEqual({ kind: "code", code: "abc", continuePath: null });
  });

  it("drops an unsafe continuePath", () => {
    expect(
      parseNativeOAuthCallback(
        "iron-link://auth?continuePath=https%3A%2F%2Fevil.com&code=abc",
        ORIGIN,
      ),
    ).toEqual({ kind: "code", code: "abc", continuePath: null });
  });

  it("passes query string errors on to the auth page", () => {
    expect(
      parseNativeOAuthCallback(
        "iron-link://auth?continuePath=%2Fgames&error=access_denied&error_description=Cancelled",
        ORIGIN,
      ),
    ).toEqual({
      kind: "error",
      search:
        "?continuePath=%2Fgames&error=access_denied&error_description=Cancelled",
    });
  });

  it("passes hash errors on to the auth page", () => {
    expect(
      parseNativeOAuthCallback(
        "iron-link://auth#error=server_error&error_code=500",
        ORIGIN,
      ),
    ).toEqual({
      kind: "error",
      search: "?error=server_error&error_code=500",
    });
  });

  it.each([
    "https://example.com/auth?code=abc",
    "iron-link://join/abc?code=abc",
    "iron-link://auth/other?code=abc",
    "iron-link://auth",
    "not a url",
  ])("ignores %s", (url) => {
    expect(parseNativeOAuthCallback(url, ORIGIN)).toBeNull();
  });
});
