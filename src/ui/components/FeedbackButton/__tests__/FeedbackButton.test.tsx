import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FeedbackButton } from "../FeedbackButton";

const press = () =>
  act(async () => {
    fireEvent.click(screen.getByRole("button"));
  });

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("FeedbackButton", () => {
  it("shows its done label for two seconds once the action works", async () => {
    render(
      <FeedbackButton
        label="Send"
        doneLabel="Sent"
        icon={<svg />}
        onAction={() => true}
      />,
    );
    expect(screen.getByRole("button")).toHaveAccessibleName("Send");

    await press();
    expect(screen.getByRole("button")).toHaveAccessibleName("Sent");
    act(() => vi.advanceTimersByTime(1999));
    expect(screen.getByRole("button")).toHaveAccessibleName("Sent");
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("button")).toHaveAccessibleName("Send");
  });

  it("starts the two seconds again when pressed again", async () => {
    render(
      <FeedbackButton
        label="Send"
        doneLabel="Sent"
        icon={<svg />}
        onAction={() => true}
      />,
    );
    await press();
    act(() => vi.advanceTimersByTime(1500));
    await press();

    act(() => vi.advanceTimersByTime(1999));
    expect(screen.getByRole("button")).toHaveAccessibleName("Sent");
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("button")).toHaveAccessibleName("Send");
  });

  it("waits for an action that takes a while", async () => {
    let finish: (worked: boolean) => void = () => {};
    render(
      <FeedbackButton
        label="Send"
        doneLabel="Sent"
        icon={<svg />}
        onAction={() =>
          new Promise<boolean>((resolve) => {
            finish = resolve;
          })
        }
      />,
    );
    await press();
    expect(screen.getByRole("button")).toHaveAccessibleName("Send");

    await act(async () => finish(true));
    expect(screen.getByRole("button")).toHaveAccessibleName("Sent");
  });

  it("keeps its label when the action fails", async () => {
    render(
      <FeedbackButton
        label="Send"
        doneLabel="Sent"
        icon={<svg />}
        onAction={() => false}
      />,
    );
    await press();
    expect(screen.getByRole("button")).toHaveAccessibleName("Send");
  });

  it("keeps both labels in the button, so it stays as wide as the longer", async () => {
    render(
      <FeedbackButton
        label="Send"
        doneLabel="Sent"
        icon={<svg />}
        onAction={() => true}
      />,
    );
    const button = screen.getByRole("button");
    expect(button).toHaveTextContent("SendSent");
    await press();
    expect(button).toHaveTextContent("SendSent");
  });

  it.each([false, true])(
    "names itself from the label showing (iconOnly: %s)",
    async (iconOnly) => {
      render(
        <FeedbackButton
          label="Send"
          doneLabel="Sent"
          icon={<svg />}
          iconOnly={iconOnly}
          getName={(label) => `${label} Face Danger`}
          onAction={() => true}
        />,
      );
      expect(screen.getByRole("button")).toHaveAccessibleName(
        "Send Face Danger",
      );
      await press();
      expect(screen.getByRole("button")).toHaveAccessibleName(
        "Sent Face Danger",
      );
    },
  );

  it("leaves no timer running once it goes", async () => {
    const { unmount } = render(
      <FeedbackButton
        label="Send"
        doneLabel="Sent"
        icon={<svg />}
        onAction={() => true}
      />,
    );
    await press();
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
