/**
 * The character sheet's assets, read through roles and names: the
 * character's own, then shared assets in their own section (on the game
 * overview the shared ones first, then each character's), Show all
 * abilities, adding through the picker, deleting with a confirmation, what a
 * reader without edit rights sees, the empty state, and a solo game with one
 * character, whose assets are one list.
 */
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent, { UserEvent } from "@testing-library/user-event";
import {
  MockedFunction,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { toast } from "ui/components/Toast";

import { useGamePermissions } from "pages/games/gamePageLayout/hooks/usePermissions";

import { useAssetsStore } from "stores/assets.store";
import { useAuthStore } from "stores/auth.store";
import { GamePermission } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";

import { TestWrapper } from "tests/TestWrapper";
import { RULESETS, loadRules } from "tests/datasworn/rulesets";

import { GameType } from "repositories/game.repository";

import { IAsset } from "services/asset.service";

import { useCanEditCharacter } from "../../../hooks/useCanEditCharacter";
import { useCharacterIdOptional } from "../../../hooks/useCharacterId";
import { AssetsSection } from "../AssetsSection";

vi.mock("pages/games/gamePageLayout/hooks/useGameId", () => ({
  useGameId: () => "game-1",
}));
vi.mock("pages/games/gamePageLayout/hooks/usePermissions", () => ({
  useGamePermissions: vi.fn(),
}));
vi.mock("../../../hooks/useCharacterId", () => ({
  useCharacterIdOptional: vi.fn(),
}));
vi.mock("../../../hooks/useCanEditCharacter", () => ({
  useCanEditCharacter: vi.fn(),
}));
vi.mock("pages/games/hooks/useRollStatAndAddToLog", () => ({
  useRollStatAndAddToLog: () => vi.fn(),
}));

const mockCharacterId = useCharacterIdOptional as MockedFunction<
  typeof useCharacterIdOptional
>;
const mockCanEdit = useCanEditCharacter as MockedFunction<
  typeof useCanEditCharacter
>;
const mockGamePermissions = useGamePermissions as MockedFunction<
  typeof useGamePermissions
>;

function setGamePermission(
  gamePermission: GamePermission,
  gameType = GameType.Coop,
) {
  mockGamePermissions.mockReturnValue({ gamePermission, gameType } as never);
}

const PROTOCOL_BOT = "asset:starforged/companion/protocol_bot";
const STARSHIP = "asset:starforged/command_vehicle/starship";
const BANSHEE = "asset:starforged/companion/banshee";

function asset(
  id: string,
  dataswornAssetId: string,
  order: number,
  owner: { characterId?: string; gameId?: string },
): IAsset {
  return {
    id,
    dataswornAssetId,
    order,
    characterId: owner.characterId ?? null,
    gameId: owner.gameId ?? null,
    enabledAbilities: {},
    controlValues: {},
    optionValues: {},
  } as IAsset;
}

const addAsset = vi.fn(() => Promise.resolve());
const deleteAsset = vi.fn(() => Promise.resolve());

function seedAssets(assets: IAsset[]) {
  useAssetsStore.setState({
    assets: Object.fromEntries(assets.map((item) => [item.id, item])),
    loading: false,
    addAsset,
    deleteAsset,
  } as never);
}

async function renderSection() {
  await act(async () => {
    render(<AssetsSection />, { wrapper: TestWrapper });
  });
}

/** Each section's title with the asset names under it. */
function assetSections() {
  // The toaster is a region too, without a heading.
  const sections = screen
    .getAllByRole("region")
    .filter((section) => within(section).queryByRole("heading", { level: 3 }));
  return sections.map((section) => ({
    title: within(section)
      .getByRole("heading", { level: 3 })
      .textContent?.trim(),
    assets: within(section)
      .getAllByRole("heading", { level: 4 })
      .map((heading) => heading.textContent?.trim()),
  }));
}

/** Opens the picker and adds an asset from one of its collections. */
async function addFromPicker(
  user: UserEvent,
  collectionName: string,
  assetName: string,
) {
  await user.click(screen.getByRole("button", { name: /^add assets?$/i }));
  const dialog = await screen.findByRole("dialog");
  await user.click(
    within(dialog).getByRole("button", {
      name: new RegExp(`^${collectionName}`),
    }),
  );
  await user.click(
    await within(dialog).findByRole("button", { name: `Add ${assetName}` }),
  );
}

describe("AssetsSection", () => {
  beforeAll(() => {
    loadRules(RULESETS.starforged.slice(0, 1));
    // jsdom has no PointerEvent, which Base UI's checkbox dispatches.
    globalThis.PointerEvent ??= class extends MouseEvent {} as never;
    globalThis.ResizeObserver ??= class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });

  beforeEach(() => {
    mockCharacterId.mockReturnValue("character-1");
    mockCanEdit.mockReturnValue(true);
    setGamePermission(GamePermission.Player);
    useGameCharactersStore.setState({
      characters: {
        "character-1": { name: "Kira" },
        "character-2": { name: "Rook" },
      },
    } as never);
    useAuthStore.setState({ uid: undefined });
    addAsset.mockClear();
    deleteAsset.mockClear();
    seedAssets([
      asset("a2", BANSHEE, 2, { characterId: "character-1" }),
      asset("a1", PROTOCOL_BOT, 1, { characterId: "character-1" }),
      asset("s1", STARSHIP, 1, { gameId: "game-1" }),
      asset("other", PROTOCOL_BOT, 1, { characterId: "character-2" }),
    ]);
  });

  afterEach(() => {
    act(() => toast.dismissAll());
  });

  it("lists the character's assets, then the shared ones, each in order", async () => {
    await renderSection();
    expect(assetSections()).toEqual([
      { title: "Kira's Assets", assets: ["Protocol Bot", "Banshee"] },
      { title: "Shared Assets", assets: ["Starship"] },
    ]);
    expect(
      screen.getByText("Shared by every character in this game."),
    ).toBeInTheDocument();
  });

  it("hides unchecked abilities until Show all abilities is ticked", async () => {
    const user = userEvent.setup();
    await renderSection();
    const second = /^When you first visit or interact/;
    expect(
      screen.queryByRole("checkbox", { description: second }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByText("Show all abilities"));
    expect(
      screen.getByRole("checkbox", { description: second }),
    ).toBeInTheDocument();
  });

  it("adds a character's asset after the last one", async () => {
    const user = userEvent.setup();
    await renderSection();
    await addFromPicker(user, "Companion Assets", "Protocol Bot");
    await waitFor(() => expect(addAsset).toHaveBeenCalledTimes(1));
    expect(addAsset).toHaveBeenCalledWith({
      dataswornAssetId: PROTOCOL_BOT,
      enabledAbilities: {},
      controlValues: {},
      optionValues: {},
      characterId: "character-1",
      gameId: null,
      order: 3,
    });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("marks shared assets in the picker and says where one was added", async () => {
    const user = userEvent.setup();
    await renderSection();
    await user.click(screen.getByRole("button", { name: /^add assets?$/i }));
    const dialog = await screen.findByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: /^Command Vehicle Assets/ }),
    );
    await user.click(
      await within(dialog).findByRole("button", { name: /^Starship.*Shared$/ }),
    );
    expect(
      within(dialog).getByText(/added once for the whole game/),
    ).toBeInTheDocument();
    await user.click(
      within(dialog).getByRole("button", { name: "Add Starship" }),
    );
    await waitFor(() => expect(addAsset).toHaveBeenCalledTimes(1));
    expect(addAsset).toHaveBeenCalledWith(
      expect.objectContaining({
        dataswornAssetId: STARSHIP,
        characterId: null,
        gameId: "game-1",
        order: 2,
      }),
    );
    expect(
      await screen.findByText("Starship added to Shared Assets"),
    ).toBeInTheDocument();
  });

  it("lists the shared assets, then each character's, on the game overview", async () => {
    mockCharacterId.mockReturnValue(undefined);
    // As the game's tabs do: the reader's characters first, then by name.
    useAuthStore.setState({ uid: "me" });
    useGameCharactersStore.setState({
      characters: {
        "character-1": { name: "Kira", uid: "them" },
        "character-2": { name: "Rook", uid: "me" },
        "character-3": { name: "Aldo", uid: "them" },
      },
    } as never);
    seedAssets([
      asset("a2", BANSHEE, 2, { characterId: "character-1" }),
      asset("a1", PROTOCOL_BOT, 1, { characterId: "character-1" }),
      asset("s1", STARSHIP, 1, { gameId: "game-1" }),
      asset("other", PROTOCOL_BOT, 1, { characterId: "character-2" }),
      asset("aldo", BANSHEE, 1, { characterId: "character-3" }),
    ]);
    await renderSection();
    expect(assetSections()).toEqual([
      { title: "Shared Assets", assets: ["Starship"] },
      { title: "Rook's Assets", assets: ["Protocol Bot"] },
      { title: "Aldo's Assets", assets: ["Banshee"] },
      { title: "Kira's Assets", assets: ["Protocol Bot", "Banshee"] },
    ]);
    // A player manages the shared ones and their own character's, but not
    // characters they can't edit.
    expect(
      screen.getByRole("button", { name: "Delete Starship" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: "Delete Protocol Bot" }),
    ).toHaveLength(1);
    expect(
      screen.queryByRole("button", { name: "Delete Banshee" }),
    ).not.toBeInTheDocument();
  });

  it("offers no Add Assets on the game overview", async () => {
    mockCharacterId.mockReturnValue(undefined);
    await renderSection();
    expect(
      screen.queryByRole("button", { name: /^add assets?$/i }),
    ).not.toBeInTheDocument();
    seedAssets([]);
    expect(await screen.findByText("No assets yet")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^add assets?$/i }),
    ).not.toBeInTheDocument();
  });

  it("deletes an asset once confirmed", async () => {
    const user = userEvent.setup();
    await renderSection();
    await user.click(
      screen.getByRole("button", { name: "Delete Protocol Bot" }),
    );
    const confirm = await screen.findByRole("alertdialog");
    expect(within(confirm).getByText("Delete Asset")).toBeInTheDocument();
    await user.click(within(confirm).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(deleteAsset).toHaveBeenCalledWith("a1"));
  });

  it("warns that deleting a shared asset removes it for everyone", async () => {
    const user = userEvent.setup();
    await renderSection();
    await user.click(screen.getByRole("button", { name: "Delete Starship" }));
    const confirm = await screen.findByRole("alertdialog");
    expect(
      within(confirm).getByText(
        "This shared asset will be removed for every character in the game.",
      ),
    ).toBeInTheDocument();
  });

  it("keeps the asset when the deletion is cancelled", async () => {
    const user = userEvent.setup();
    await renderSection();
    await user.click(
      screen.getByRole("button", { name: "Delete Protocol Bot" }),
    );
    const confirm = await screen.findByRole("alertdialog");
    await user.click(within(confirm).getByRole("button", { name: "Cancel" }));
    await waitFor(() =>
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument(),
    );
    expect(deleteAsset).not.toHaveBeenCalled();
  });

  it("lets a player who can't edit the character manage only shared assets", async () => {
    const user = userEvent.setup();
    mockCanEdit.mockReturnValue(false);
    await renderSection();
    expect(
      screen.getByRole("button", { name: "Delete Starship" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Delete Protocol Bot" }),
    ).not.toBeInTheDocument();
    await addFromPicker(user, "Companion Assets", "Protocol Bot");
    expect(
      await screen.findByText(
        "You can't change this character, so you can only add shared assets here",
      ),
    ).toBeInTheDocument();
    expect(addAsset).not.toHaveBeenCalled();
  });

  it("offers no Add Assets or Delete to a viewer", async () => {
    mockCanEdit.mockReturnValue(false);
    setGamePermission(GamePermission.Viewer);
    await renderSection();
    expect(
      screen.queryByRole("button", { name: /^add assets?$/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Show all abilities")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^Delete / }),
    ).not.toBeInTheDocument();
  });

  it("shows an empty state that offers Add Assets", async () => {
    const user = userEvent.setup();
    seedAssets([]);
    await renderSection();
    expect(screen.getByText("No assets yet")).toBeInTheDocument();
    expect(screen.queryByText("Show all abilities")).not.toBeInTheDocument();
    await addFromPicker(user, "Companion Assets", "Protocol Bot");
    await waitFor(() =>
      expect(addAsset).toHaveBeenCalledWith(
        expect.objectContaining({ characterId: "character-1", order: 1 }),
      ),
    );
  });

  it("shows the empty state without Add Assets to a viewer", async () => {
    setGamePermission(GamePermission.Viewer);
    seedAssets([]);
    await renderSection();
    expect(screen.getByText("No assets yet")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^add assets?$/i }),
    ).not.toBeInTheDocument();
  });

  it("lists a one-character solo game's assets together, unmarked", async () => {
    const user = userEvent.setup();
    setGamePermission(GamePermission.Player, GameType.Solo);
    useGameCharactersStore.setState({
      characters: { "character-1": { name: "Kira" } },
    } as never);
    await renderSection();
    expect(screen.queryByText("Shared Assets")).not.toBeInTheDocument();
    expect(
      screen
        .getAllByRole("heading", { level: 3 })
        .map((heading) => heading.textContent?.trim()),
    ).toEqual(["Protocol Bot", "Banshee", "Starship"]);

    await user.click(screen.getByRole("button", { name: /^add assets?$/i }));
    const dialog = await screen.findByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: /^Command Vehicle Assets/ }),
    );
    const row = await within(dialog).findByRole("button", {
      name: /^Starship/,
    });
    expect(row).not.toHaveAccessibleName(/Shared$/);
    await user.click(row);
    expect(
      within(dialog).queryByText(/added once for the whole game/),
    ).not.toBeInTheDocument();
    await user.click(
      within(dialog).getByRole("button", { name: "Add Starship" }),
    );
    await waitFor(() => expect(addAsset).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(
      screen.queryByText("Starship added to Shared Assets"),
    ).not.toBeInTheDocument();
  });
});
