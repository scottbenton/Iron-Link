import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { useReleaseNotesStore } from "stores/releaseNotes.store";

import { ReleaseNotes } from "..";

const service = vi.hoisted(() => ({
  lastSeen: "0.2.0" as string | null,
  getLastSeenVersion: vi.fn(),
  setLastSeenVersion: vi.fn(),
}));
vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("lib/appVersion.lib", async (importOriginal) => ({
  ...(await importOriginal<typeof import("lib/appVersion.lib")>()),
  getAppVersion: () => "0.3.0",
}));
vi.mock("services/user.service", () => ({
  UserService: {
    getLastSeenVersion: service.getLastSeenVersion,
    setLastSeenVersion: service.setLastSeenVersion,
  },
}));
vi.mock("stores/auth.store", () => ({ useUID: () => "reader" }));
vi.mock("../releaseNotes.lib", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../releaseNotes.lib")>()),
  getReleaseNotes: () => [
    {
      version: "0.3.0",
      title: "Worlds",
      body: "Build worlds. [Read more](https://example.com/0-3)",
    },
  ],
}));

// The dialog loads lazily and pulls in the Datasworn rules through
// MarkdownRenderer; loading it once here keeps the first test within the
// default wait.
beforeAll(async () => {
  await import("../ReleaseNotesDialog");
});

beforeEach(() => {
  vi.clearAllMocks();
  service.getLastSeenVersion.mockImplementation(() =>
    Promise.resolve(service.lastSeen),
  );
  service.setLastSeenVersion.mockResolvedValue(undefined);
  useReleaseNotesStore.setState({
    uid: undefined,
    lastSeenVersion: null,
    loading: false,
  });
});

describe("ReleaseNotes", () => {
  it("shows newer notes once and records the running version on Done", async () => {
    service.lastSeen = "0.2.0";
    render(<ReleaseNotes />);

    expect(
      await screen.findByRole("dialog", { name: "What's New" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Build worlds\./)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Read more" })).toHaveAttribute(
      "target",
      "_blank",
    );

    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(service.setLastSeenVersion).toHaveBeenCalledWith("reader", "0.3.0");
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("starts a new account on the running version without showing notes", async () => {
    service.lastSeen = null;
    render(<ReleaseNotes />);

    await waitFor(() =>
      expect(service.setLastSeenVersion).toHaveBeenCalledWith(
        "reader",
        "0.3.0",
      ),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
