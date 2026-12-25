import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ColorModeToggle } from "../ColorModeToggle";
import { GameSettingsMenu } from "../GameSettingsMenu";
import { SettingsMenu, SettingsMenuProps } from "../SettingsMenu";
import {
  getCharacterMenuItems,
  getGameMenuItems,
  getSettingsMenuSections,
} from "../settingsMenuSections";

const kira = { name: "Kira Vale", isOwner: true };
const archive = { name: "The Drowned Archive", isGuide: true };

function sectionIds(...args: Parameters<typeof getSettingsMenuSections>) {
  return getSettingsMenuSections(...args).map((section) => section.id);
}

function itemsOf(
  context: Parameters<typeof getSettingsMenuSections>[0],
  id: string,
) {
  return getSettingsMenuSections(context).find((section) => section.id === id)
    ?.items;
}

describe("getSettingsMenuSections", () => {
  it("shows only Theme and the app outside a game", () => {
    expect(sectionIds({})).toEqual(["theme", "app"]);
  });

  it("adds the character and the game where they apply, in order", () => {
    expect(sectionIds({ character: kira, game: archive })).toEqual([
      "character",
      "game",
      "theme",
      "app",
    ]);
    expect(sectionIds({ game: archive })).toEqual(["game", "theme", "app"]);
  });

  it("gives a Guide every game item, Delete Game last", () => {
    expect(itemsOf({ game: archive }, "game")).toEqual([
      "gameName",
      "gameRulesets",
      "logSound",
      "deleteGame",
    ]);
  });

  it("gives a player only what applies to them", () => {
    const game = { ...archive, isGuide: false, secondScreen: true };
    expect(itemsOf({ game }, "game")).toEqual(["logSound", "secondScreen"]);
  });

  it("offers Practice Rolls to everyone, after the log sound, where asked", () => {
    const player = { ...archive, isGuide: false, secondScreen: true };
    expect(itemsOf({ game: player, practiceRolls: false }, "game")).toEqual([
      "logSound",
      "practiceRolls",
      "secondScreen",
    ]);
    const soloPlayer = { ...archive, isGuide: false, solo: true };
    expect(itemsOf({ game: soloPlayer, practiceRolls: true }, "game")).toEqual([
      "practiceRolls",
    ]);
    expect(itemsOf({ game: archive }, "game")).not.toContain("practiceRolls");
  });
  it("leaves the log sound and Edit Access out of a solo game", () => {
    const game = { ...archive, solo: true };
    expect(itemsOf({ character: kira, game }, "game")).toEqual([
      "gameName",
      "gameRulesets",
      "deleteGame",
    ]);
    expect(itemsOf({ character: kira, game }, "character")).toEqual([
      "characterDetails",
      "characterStats",
      "deleteCharacter",
    ]);
    // The game's only character: Delete Game covers it.
    const only = { ...kira, deleteTakesGame: true };
    expect(itemsOf({ character: only, game }, "character")).toEqual([
      "characterDetails",
      "characterStats",
    ]);
  });

  it("keeps Edit Access and Delete Character for the owner", () => {
    const shared = { name: "Senna Ash-Eye", isOwner: false };
    expect(itemsOf({ character: shared, game: archive }, "character")).toEqual([
      "characterDetails",
      "characterStats",
    ]);
  });

  it("adds Admin Settings for admins and Sign Out when signed in", () => {
    expect(itemsOf({ isAdmin: true }, "app")).toEqual([
      "colorMode",
      "accessibility",
      "advancedFeatures",
      "admin",
      "signOut",
    ]);
    expect(itemsOf({ signedIn: false }, "app")).not.toContain("signOut");
  });

  it("leaves Dark Mode out for the rail, which has its own toggle", () => {
    expect(itemsOf({ hideColorMode: true }, "app")).toEqual([
      "accessibility",
      "advancedFeatures",
      "signOut",
    ]);
  });

  it("offers Game Layout after Dark Mode only where it applies", () => {
    expect(itemsOf({ gamePageLayout: "notesFirst" }, "app")).toEqual([
      "colorMode",
      "gamePageLayout",
      "accessibility",
      "advancedFeatures",
      "signOut",
    ]);
    expect(itemsOf({}, "app")).not.toContain("gamePageLayout");
  });

  it("leaves Change Theme out with hideTheme", () => {
    expect(sectionIds({ hideTheme: true })).toEqual(["app"]);
  });

  it("puts Theme before Delete in the character column's menu", () => {
    expect(getCharacterMenuItems(kira, archive)).toEqual([
      "characterDetails",
      "characterStats",
      "characterAccess",
      "theme",
      "deleteCharacter",
    ]);
  });

  it("puts Theme before Delete in the game overview's menu", () => {
    expect(getGameMenuItems(archive, { theme: true })).toEqual([
      "gameName",
      "gameRulesets",
      "logSound",
      "theme",
      "deleteGame",
    ]);
    expect(getGameMenuItems({ ...archive, isGuide: false })).toEqual([
      "logSound",
    ]);
    expect(
      getGameMenuItems({ ...archive, isGuide: false, solo: true }),
    ).toEqual([]);
  });
});

const baseProps: SettingsMenuProps = {
  colorMode: "dark",
  onColorModeChange: () => {},
  onSelect: () => {},
  defaultOpen: true,
};

describe("SettingsMenu", () => {
  it("labels each section that applies and checks Dark Mode", async () => {
    render(<SettingsMenu {...baseProps} character={kira} game={archive} />);
    expect(await screen.findByText("Kira Vale Settings")).toBeInTheDocument();
    expect(screen.getByText("Game Settings")).toBeInTheDocument();
    expect(screen.getByText("App Settings")).toBeInTheDocument();
    expect(
      screen.getByRole("menuitemcheckbox", { name: "Dark Mode" }),
    ).toHaveAttribute("aria-checked", "true");
  });

  it("shows the log sound as a device checkbox", async () => {
    const onLogSoundChange = vi.fn();
    render(
      <SettingsMenu
        {...baseProps}
        game={{ ...archive, isGuide: false }}
        logSound
        onLogSoundChange={onLogSoundChange}
      />,
    );
    const item = await screen.findByRole("menuitemcheckbox", {
      name: /Sound on New Log Messages/,
    });
    expect(item).toHaveAttribute("aria-checked", "true");
    expect(item).toHaveTextContent("On this device only");
    await userEvent.click(item);
    expect(onLogSoundChange).toHaveBeenCalledWith(false);
  });

  it("shows Practice Rolls as a checkbox that says what it does", async () => {
    const onPracticeRollsChange = vi.fn();
    render(
      <SettingsMenu
        {...baseProps}
        game={archive}
        practiceRolls={false}
        onPracticeRollsChange={onPracticeRollsChange}
      />,
    );
    const item = await screen.findByRole("menuitemcheckbox", {
      name: /Practice Rolls/,
    });
    expect(item).toHaveAttribute("aria-checked", "false");
    expect(item).toHaveTextContent(
      "While this is on, your rolls are not saved to the Game Log and are shown only to you.",
    );
    await userEvent.click(item);
    expect(onPracticeRollsChange).toHaveBeenCalledWith(true);
  });

  it("hangs a Practice Rolls On chip from the gear while practice is on", async () => {
    const closed = { ...baseProps, defaultOpen: false };
    const { rerender } = render(
      <SettingsMenu {...closed} game={archive} practiceRolls={false} />,
    );
    expect(screen.getByRole("button", { name: "Settings" })).toBeVisible();
    expect(screen.queryByText("Practice Rolls On")).not.toBeInTheDocument();

    // Outside a game the menu has no practice item to stand for.
    rerender(<SettingsMenu {...closed} practiceRolls />);
    expect(screen.getByRole("button", { name: "Settings" })).toBeVisible();
    expect(screen.queryByText("Practice Rolls On")).not.toBeInTheDocument();

    rerender(<SettingsMenu {...closed} game={archive} practiceRolls />);
    const gear = screen.getByRole("button", {
      name: "Settings, Practice Rolls On",
    });
    // The chip is part of the gear's button, so tapping it opens the menu.
    const chip = within(gear).getByText("Practice Rolls On");
    await userEvent.click(chip);
    expect(
      await screen.findByRole("menuitemcheckbox", { name: /Practice Rolls/ }),
    ).toHaveAttribute("aria-checked", "true");
  });

  it("chooses the game page layout in its dialog", async () => {
    const onGamePageLayoutChange = vi.fn();
    render(
      <SettingsMenu
        {...baseProps}
        gamePageLayout="notesFirst"
        onGamePageLayoutChange={onGamePageLayoutChange}
      />,
    );
    const item = await screen.findByRole("menuitem", { name: /Game Layout/ });
    expect(item).toHaveTextContent("Notes First");
    await userEvent.click(item);
    const dialog = await screen.findByRole("dialog", { name: "Game Layout" });
    expect(
      within(dialog).getByRole("radio", { name: "Notes First" }),
    ).toBeChecked();
    await userEvent.click(
      within(dialog).getByRole("radio", { name: "Sheet First" }),
    );
    expect(onGamePageLayoutChange).toHaveBeenCalledWith("sheetFirst");
    await userEvent.click(within(dialog).getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("moves the Game Log from the Game Layout dialog", async () => {
    const onColumnChange = vi.fn();
    render(
      <SettingsMenu
        {...baseProps}
        gamePageLayout="notesFirst"
        onGamePageLayoutChange={() => {}}
        gameLog={{
          column: "end",
          columnNames: { start: "Character", main: "Notes", end: "Reference" },
          onColumnChange,
          sheetFirstColumn: "reference",
          sheetFirstColumnNames: {
            reference: "Reference",
            tabs: "Center Tabs",
          },
          onSheetFirstColumnChange: () => {},
        }}
      />,
    );
    await userEvent.click(
      await screen.findByRole("menuitem", { name: /Game Layout/ }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Game Layout" });
    const group = within(dialog).getByRole("radiogroup", {
      name: "Game Log",
    });
    expect(
      within(group).getByRole("radio", { name: "Reference" }),
    ).toBeChecked();
    await userEvent.click(within(group).getByRole("radio", { name: "Notes" }));
    expect(onColumnChange).toHaveBeenCalledWith("main");
  });

  it("drops Dark Mode with hideColorMode", async () => {
    render(<SettingsMenu {...baseProps} hideColorMode />);
    expect(await screen.findByText("App Settings")).toBeInTheDocument();
    expect(
      screen.queryByRole("menuitemcheckbox", { name: "Dark Mode" }),
    ).toBeNull();
  });

  it("says Change Theme covers the game in a solo game with one character", async () => {
    const solo = { ...archive, solo: true };
    const { unmount } = render(
      <SettingsMenu {...baseProps} character={kira} game={solo} />,
    );
    expect(
      await screen.findByRole("menuitem", {
        name: "Change Theme",
        description: /This game or the app/,
      }),
    ).toBeInTheDocument();
    unmount();
    render(
      <SettingsMenu
        {...baseProps}
        character={kira}
        game={{ ...solo, characterCount: 2 }}
      />,
    );
    expect(
      await screen.findByRole("menuitem", {
        name: "Change Theme",
        description: /Your characters, this game or the app/,
      }),
    ).toBeInTheDocument();
  });

  it("shows no character or game section on the games list", async () => {
    render(<SettingsMenu {...baseProps} />);
    expect(await screen.findByText("App Settings")).toBeInTheDocument();
    expect(screen.queryByText("Game Settings")).toBeNull();
    expect(screen.queryByRole("menuitem", { name: "Delete Game" })).toBeNull();
    expect(
      screen.getByRole("menuitem", { name: /Change Theme/ }),
    ).toBeInTheDocument();
  });
});

describe("GameSettingsMenu", () => {
  it("shows only the game's settings under its heading", async () => {
    render(
      <GameSettingsMenu
        game={archive}
        showTheme
        onSelect={() => {}}
        defaultOpen
      />,
    );
    expect(await screen.findByText("Game Settings")).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /Change Theme/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText("App Settings")).not.toBeInTheDocument();
  });

  it("renders nothing when no game setting applies", () => {
    render(
      <GameSettingsMenu
        game={{ ...archive, isGuide: false, solo: true }}
        onSelect={() => {}}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Game Settings" }),
    ).not.toBeInTheDocument();
  });
});

describe("ColorModeToggle", () => {
  it("is named for the mode it switches to and switches to it", async () => {
    const onColorModeChange = vi.fn();
    const { rerender } = render(
      <ColorModeToggle
        colorMode="light"
        onColorModeChange={onColorModeChange}
      />,
    );
    const button = screen.getByRole("button", { name: "Switch to dark mode" });
    expect(button).not.toHaveAttribute("aria-pressed");
    await userEvent.click(button);
    expect(onColorModeChange).toHaveBeenCalledWith("dark");

    rerender(
      <ColorModeToggle
        colorMode="dark"
        onColorModeChange={onColorModeChange}
      />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Switch to light mode" }),
    );
    expect(onColorModeChange).toHaveBeenLastCalledWith("light");
  });
});
