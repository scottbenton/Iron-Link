/**
 * The character and game settings menus take their items from a component,
 * which MUI's Menu cannot autofocus. Opening either from the keyboard must
 * still put focus on the first item so the arrow keys move through them.
 */
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { AppSettingsMenu } from "components/Layout/AppSettingsMenu";

import { CharacterSettingsMenu } from "pages/games/characterSheet/components/CharacterSettingsMenu";
import { CharacterMenuItems } from "pages/games/characterSheet/components/CharacterSettingsMenu/CharacterMenuItems";
import { GameSettingsMenu } from "pages/games/overviewSheet/gameSettings/GameSettingsMenu";
import { GameSettingsMenuItems } from "pages/games/overviewSheet/gameSettings/GameSettingsMenuItems";

import { GamePermission } from "stores/game.store";

import { TestWrapper } from "tests/TestWrapper";

import { GameType } from "repositories/game.repository";

vi.mock("lib/supabase.lib", () => ({ supabase: {} }));
vi.mock("material-ui-confirm", () => ({ useConfirm: () => vi.fn() }));
vi.mock("pages/games/characterSheet/hooks/useCharacterId", () => ({
  useCharacterId: () => "kira",
  useCharacterIdOptional: () => "kira",
}));
vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameId: () => "game",
  useGameIdOptional: () => "game",
}));
vi.mock("pages/games/gamePageLayout/hooks/usePermissions", () => ({
  useGamePermissions: () => ({
    gamePermission: GamePermission.Guide,
    gameType: GameType.Coop,
  }),
}));
vi.mock("stores/gameCharacters.store", async (importOriginal) => ({
  ...(await importOriginal<typeof import("stores/gameCharacters.store")>()),
  useCharacterAccess: () => ({ canEdit: true, isOwner: true }),
}));
// The dialogs stay closed here; leave them out to keep the test quick.
vi.mock(
  "pages/games/characterSheet/components/CharacterSettingsMenu/CharacterMenuDialogs",
  () => ({ CharacterMenuDialogs: () => null }),
);
vi.mock(
  "pages/games/overviewSheet/gameSettings/GameSettingsMenuDialogs",
  () => ({
    GameSettingsMenuDialogs: () => null,
  }),
);

describe.each([
  { name: "Character Settings", Menu: CharacterSettingsMenu },
  { name: "Game Settings", Menu: GameSettingsMenu },
  {
    // The phone nav bar's menu, which leads with both of the above.
    name: "App Settings",
    Menu: () => (
      <AppSettingsMenu
        menuItems={[GameSettingsMenuItems, CharacterMenuItems]}
      />
    ),
  },
])("$name menu", ({ name, Menu }) => {
  it("opens with Enter on its first item and moves with the arrow keys", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <TestWrapper>
          <Menu />
        </TestWrapper>
      </MemoryRouter>,
    );

    await user.tab();
    expect(screen.getByRole("button", { name })).toHaveFocus();
    await user.keyboard("{Enter}");

    const items = await screen.findAllByRole("menuitem");
    await waitFor(() => expect(items[0]).toHaveFocus());

    await user.keyboard("{ArrowDown}");
    expect(items[1]).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(items[0]).toHaveFocus();
  });
});
