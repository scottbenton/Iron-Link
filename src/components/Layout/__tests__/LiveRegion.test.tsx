import { act, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { LiveRegion } from "ui/components/Announcer";

import { useAppState } from "stores/appState.store";

import { TestWrapper } from "tests/TestWrapper";

// Pins how announcements reach screen readers today, so moving the library
// onto the same store keeps it: one call (useSetAnnouncement) and a page
// region.

function announce(message: string) {
  act(() => useAppState.getState().setAnnouncement(message));
}

function pageRegion() {
  return document.getElementById("live-region")!;
}

beforeEach(() => {
  useAppState.setState({ announcement: null, announcementId: 0 });
});

afterEach(() => {
  useAppState.setState({ announcement: null, announcementId: 0 });
});

describe("announcements", () => {
  it("reads an announcement in the page's polite live region", async () => {
    render(<LiveRegion id={"live-region"} />, { wrapper: TestWrapper });
    expect(pageRegion()).toHaveAttribute("aria-live", "polite");
    expect(pageRegion()).toBeEmptyDOMElement();

    announce("Strong hit on Face Danger");
    await waitFor(() =>
      expect(pageRegion()).toHaveTextContent("Strong hit on Face Danger"),
    );
  });

  it("reads the same message again by clearing the region first", async () => {
    render(<LiveRegion id={"live-region"} />, { wrapper: TestWrapper });
    announce("Momentum 3");
    await waitFor(() => expect(pageRegion()).toHaveTextContent("Momentum 3"));

    announce("Momentum 3");
    // Cleared, then written again, so a screen reader reads the repeat.
    expect(pageRegion()).toBeEmptyDOMElement();
    await waitFor(() => expect(pageRegion()).toHaveTextContent("Momentum 3"));
  });

  it("does not read an earlier announcement when a region mounts later", async () => {
    announce("Weak hit");
    render(<LiveRegion id={"live-region"} />, { wrapper: TestWrapper });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 200));
    });
    expect(pageRegion()).toBeEmptyDOMElement();
  });
});
