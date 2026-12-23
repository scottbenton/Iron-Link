import type { Datasworn } from "@datasworn-community/core";
import starforged from "@datasworn-community/starforged/json/starforged.json";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ActionToolbar } from "ui/layout/ActionToolbar";

import type { WorldTruthChoice } from "lib/worldTruths.lib";

import { TestWrapper } from "tests/TestWrapper";

import { WorldTruthsCount } from "../WorldTruthsCount";
import { WorldTruthsRollUnchosenButton } from "../WorldTruthsRollUnchosenButton";
import { WorldTruthsView } from "../WorldTruthsView";

// Characterization tests for the truths screen (slice 17): its loading, error
// and empty states, one section per truth with quest starters for Guides
// only, and the strip's count and Roll unchosen truths.

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));

const truths = Object.values(
  (starforged as unknown as Datasworn.Ruleset).truths!,
);

interface Summary {
  truths: Datasworn.Truth[] | undefined;
  choices: Record<string, WorldTruthChoice>;
  loading: boolean;
  error: unknown;
  total: number;
  chosen: number;
}

const mocks = vi.hoisted(() => ({
  summary: {} as Summary,
  questStarters: {} as Record<string, string>,
  rollUnchosen: vi.fn(),
}));

vi.mock("../useWorldTruthsSummary", () => ({
  useWorldTruthsSummary: () => mocks.summary,
}));
vi.mock("../useWorldTruthActions", () => ({
  useWorldTruthActions: () => ({
    choose: vi.fn(),
    roll: vi.fn(),
    rollSubOption: vi.fn(),
    rollUnchosen: mocks.rollUnchosen,
    writeOwn: vi.fn(() => Promise.resolve()),
  }),
}));
vi.mock("stores/worldTruths.store", () => ({
  useWorldTruthQuestStarters: () => mocks.questStarters,
}));

function choose(truth: Datasworn.Truth, index = 0): WorldTruthChoice {
  return {
    truthId: truth._id,
    optionId: truth.options[index]._id,
    subOptionId: null,
    customDescription: null,
  };
}

beforeEach(() => {
  mocks.summary = {
    truths,
    choices: {},
    loading: false,
    error: undefined,
    total: truths.length,
    chosen: 0,
  };
  mocks.questStarters = {};
  mocks.rollUnchosen.mockClear();
});

function renderView(canEdit: boolean) {
  render(
    <TestWrapper>
      <WorldTruthsView worldId="w" settingKey="starforged" canEdit={canEdit} />
    </TestWrapper>,
  );
}

describe("WorldTruthsView", () => {
  it("says when the truths could not be loaded", () => {
    mocks.summary.error = new Error("nope");
    renderView(true);
    expect(
      screen.getByText("This world's truths could not be loaded."),
    ).toBeInTheDocument();
  });

  it("shows progress while the truths load", () => {
    mocks.summary.loading = true;
    renderView(true);
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("explains a setting with no truths", () => {
    mocks.summary.truths = [];
    renderView(true);
    expect(
      screen.getByText(
        "This world's setting has no truths. Choose a setting in World settings to use its truths.",
      ),
    ).toBeInTheDocument();
  });

  it("numbers one section per truth, in the setting's order", () => {
    mocks.summary.choices = Object.fromEntries(
      truths.map((truth) => [truth._id, choose(truth)]),
    );
    renderView(false);
    truths.forEach((truth, index) => {
      expect(
        screen.getByRole("region", { name: `${index + 1}. ${truth.name}` }),
      ).toBeInTheDocument();
    });
    expect(screen.queryByText("Quest starter")).not.toBeInTheDocument();
  });

  it("shows a written truth's quest starter to Guides only", () => {
    const [first] = truths;
    mocks.summary.truths = [first];
    mocks.summary.choices = {
      [first._id]: {
        truthId: first._id,
        optionId: null,
        subOptionId: null,
        customDescription: "We lit the fire.",
      },
    };
    mocks.questStarters = { [first._id]: "Find who kept the embers." };

    renderView(true);
    expect(screen.getByText("We lit the fire.")).toBeInTheDocument();
    expect(screen.getByText("Find who kept the embers.")).toBeInTheDocument();
  });

  it("keeps a written truth's quest starter from players", () => {
    const [first] = truths;
    mocks.summary.truths = [first];
    mocks.summary.choices = {
      [first._id]: {
        truthId: first._id,
        optionId: null,
        subOptionId: null,
        customDescription: "We lit the fire.",
      },
    };
    mocks.questStarters = { [first._id]: "Find who kept the embers." };

    renderView(false);
    expect(screen.getByText("We lit the fire.")).toBeInTheDocument();
    expect(
      screen.queryByText("Find who kept the embers."),
    ).not.toBeInTheDocument();
  });
});

describe("truths strip", () => {
  function renderStrip() {
    render(
      <TestWrapper>
        <ActionToolbar label="Truths actions">
          <WorldTruthsCount worldId="w" settingKey="starforged" />
          <WorldTruthsRollUnchosenButton worldId="w" settingKey="starforged" />
        </ActionToolbar>
      </TestWrapper>,
    );
  }

  it("counts the chosen truths and rolls only the unchosen ones", async () => {
    const [first, ...rest] = truths;
    mocks.summary.choices = { [first._id]: choose(first) };
    mocks.summary.chosen = 1;
    renderStrip();

    expect(
      screen.getByText(`1 of ${truths.length} chosen`),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Roll unchosen truths" }),
    );
    expect(mocks.rollUnchosen).toHaveBeenCalledWith(rest);
  });

  it("can't roll once every truth is chosen", () => {
    mocks.summary.choices = Object.fromEntries(
      truths.map((truth) => [truth._id, choose(truth)]),
    );
    mocks.summary.chosen = truths.length;
    renderStrip();

    // A toolbar item stays focusable when it can't act, so it is
    // aria-disabled rather than disabled.
    expect(
      screen.getByRole("button", { name: "Roll unchosen truths" }),
    ).toHaveAttribute("aria-disabled", "true");
  });

  it("shows nothing while loading or for a setting without truths", () => {
    mocks.summary = {
      truths: [],
      choices: {},
      loading: false,
      error: undefined,
      total: 0,
      chosen: 0,
    };
    render(
      <TestWrapper>
        <ActionToolbar label="Truths actions">
          <div data-testid="strip">
            <WorldTruthsCount worldId="w" settingKey={null} />
            <WorldTruthsRollUnchosenButton worldId="w" settingKey={null} />
          </div>
        </ActionToolbar>
      </TestWrapper>,
    );
    expect(screen.getByTestId("strip")).toBeEmptyDOMElement();
  });
});
