import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
  Link,
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router";
import { describe, expect, it } from "vitest";

import {
  routeFocusTarget,
  useFocusPageOnNavigate,
} from "../useFocusPageOnNavigate";

function Layout(props: { children: React.ReactNode }) {
  useFocusPageOnNavigate("main");
  return (
    <>
      <nav>
        <Link to="/games">Games</Link>
        <Link to="/worlds">Worlds</Link>
      </nav>
      <main id="main" tabIndex={-1}>
        {props.children}
      </main>
    </>
  );
}

function LoadingPage() {
  const [loaded, setLoaded] = useState(false);
  return loaded ? (
    <h1>Ironlands</h1>
  ) : (
    <button onClick={() => setLoaded(true)}>Finish loading</button>
  );
}

function ReferencePage() {
  const { pathname } = useLocation();
  const item = pathname.split("/")[4];
  return (
    <>
      <h1>Reference</h1>
      <h2 {...routeFocusTarget("if-lost")}>Moves</h2>
      <Link to="/reference/sf/moves/face-danger">Face Danger</Link>
      {item ? (
        <>
          <h2 {...routeFocusTarget("always")}>{item}</h2>
          <Link to="/reference/sf/moves">Back</Link>
        </>
      ) : (
        <Link to="/reference/sf/moves/gather">Gather Information</Link>
      )}
    </>
  );
}

function renderApp(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Layout>
        <Routes>
          <Route path="/games" element={<h1>Your Games</h1>} />
          <Route
            path="/games/:id/*"
            element={
              <>
                <h1>Game</h1>
                <Link to="/games/abc/c/kai">Kai</Link>
              </>
            }
          />
          <Route path="/worlds" element={<LoadingPage />} />
          <Route
            path="/reference/:tab/:section/*"
            element={<ReferencePage />}
          />
        </Routes>
      </Layout>
    </MemoryRouter>,
  );
}

describe("useFocusPageOnNavigate", () => {
  it("leaves focus alone on the first load", () => {
    renderApp("/games");
    expect(document.activeElement).toBe(document.body);
  });

  it("moves focus to the new page's h1", async () => {
    const user = userEvent.setup();
    renderApp("/worlds");
    await user.click(screen.getByRole("link", { name: "Games" }));
    expect(screen.getByRole("heading", { name: "Your Games" })).toHaveFocus();
  });

  it("starts a new page at its top", async () => {
    const user = userEvent.setup();
    renderApp("/worlds");
    document.documentElement.scrollTop = 400;
    await user.click(screen.getByRole("link", { name: "Games" }));
    expect(document.documentElement.scrollTop).toBe(0);
  });

  it("focuses main until the h1 renders, then the h1", async () => {
    const user = userEvent.setup();
    renderApp("/games");
    await user.click(screen.getByRole("link", { name: "Worlds" }));
    expect(screen.getByRole("main")).toHaveFocus();

    act(() => screen.getByRole("button", { name: "Finish loading" }).click());
    // The MutationObserver callback runs as a microtask.
    await act(async () => {});
    expect(screen.getByRole("heading", { name: "Ironlands" })).toHaveFocus();
  });

  it("keeps focus on a control that stays within the same page", async () => {
    const user = userEvent.setup();
    renderApp("/games/abc");
    const link = screen.getByRole("link", { name: "Kai" });
    await user.click(link);
    expect(link).toHaveFocus();
  });

  it("moves focus within a page to its route focus target", async () => {
    const user = userEvent.setup();
    renderApp("/reference/sf/moves");
    await user.click(screen.getByRole("link", { name: "Face Danger" }));
    expect(screen.getByRole("heading", { name: "face-danger" })).toHaveFocus();
  });

  it("moves focus to an if-lost target only when focus went away", async () => {
    const user = userEvent.setup();
    renderApp("/reference/sf/moves/face-danger");
    await user.click(screen.getByRole("link", { name: "Back" }));
    expect(screen.getByRole("heading", { name: "Moves" })).toHaveFocus();
  });

  it("leaves the scroll alone when stepping back through history", async () => {
    const user = userEvent.setup();
    function BackButton() {
      const navigate = useNavigate();
      return <button onClick={() => navigate(-1)}>Go back</button>;
    }
    render(
      <MemoryRouter initialEntries={["/worlds"]}>
        <Layout>
          <BackButton />
          <Routes>
            <Route path="/games" element={<h1>Your Games</h1>} />
            <Route path="/worlds" element={<h1>Worlds</h1>} />
          </Routes>
        </Layout>
      </MemoryRouter>,
    );
    await user.click(screen.getByRole("link", { name: "Games" }));
    document.documentElement.scrollTop = 400;
    await user.click(screen.getByRole("button", { name: "Go back" }));
    expect(document.documentElement.scrollTop).toBe(400);
    expect(screen.getByRole("heading", { name: "Worlds" })).toHaveFocus();
  });
});
