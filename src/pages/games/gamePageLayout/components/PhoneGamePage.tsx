import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";

import { ErrorBoundary } from "components/ErrorBoundary";
import { useFillShell } from "components/Layout/useFillShell";
import { RecentRollsDock } from "components/characters/rolls/RecentRollsDock";
import { MoveTree } from "components/datasworn/MoveTree";
import { OracleTree } from "components/datasworn/OracleTree";

import { VisuallyHidden } from "ui/components/VisuallyHidden";
import {
  ChatsCircleIcon,
  DiceFiveIcon,
  FileTextIcon,
  HandFistIcon,
  UserIcon,
  UsersThreeIcon,
} from "ui/icons";
import { MobileNav, MobileNavItem } from "ui/layout";
import { Box, Flex } from "ui/primitives";
import { unstickWhileKeyboardOpen } from "ui/styles/editingToolbar";

import { GameLog } from "pages/games/characterSheet/components/GameLog";
import { NotesSection } from "pages/games/characterSheet/components/NotesSection";
import { useGamePermissions } from "pages/games/gamePageLayout/hooks/usePermissions";

import { useAppState, useSetAnnouncement } from "stores/appState.store";

import { GameType } from "repositories/game.repository";

type PhoneSection = "page" | "notes" | "moves" | "oracles" | "log";

export interface PhoneGamePageProps {
  /** A character's page, rather than the game's overview. */
  onCharacter: boolean;
  /** Where the character or overview page is: moving to another resets. */
  pageKey: string;
  banner?: ReactNode;
}

/**
 * The game page on phones: one section at a time, the page (a character or
 * the game's overview), the notes, the moves, the oracles or the game log,
 * chosen from the bottom bar. Every section stays mounted, so an open note
 * or a scrolled list keeps its place. Second Screen, the reference column's
 * last tab elsewhere, is in the game's settings menu here.
 *
 * The notes scroll with the page. While a note is read, the top bar and the
 * note tabs stay at the top of the screen and the breadcrumbs scroll away
 * above the text. While it is edited, its formatting bar has the top to
 * itself: the bars above keep their places in the page and scroll away. The
 * other sections fill the screen and scroll on their own.
 */
export function PhoneGamePage(props: PhoneGamePageProps) {
  const { onCharacter, pageKey, banner } = props;
  const { t } = useTranslation();
  const [section, setSection] = useState<PhoneSection>("page");

  const unread = useAppState((state) => state.gameLogNotificationCount);
  const { gameType } = useGamePermissions();
  const announce = useSetAnnouncement();

  // Another character, or the overview, opens on its own page.
  useEffect(() => {
    setSection("page");
  }, [pageKey]);

  const notesShown = section === "notes";
  useFillShell(!notesShown);

  // The page's scroll position belongs to the notes while they show: noted
  // as they scroll, and put back when they show again, once the page has
  // stopped filling the screen. A layout effect, so it stops listening
  // before hiding the notes shortens the page.
  const notesScroll = useRef(0);
  useLayoutEffect(() => {
    if (!notesShown) return;
    const saved = notesScroll.current;
    const frame =
      saved > 0
        ? requestAnimationFrame(() => window.scrollTo(0, saved))
        : undefined;
    const onScroll = () => {
      notesScroll.current = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [notesShown]);

  const sections: {
    id: PhoneSection;
    label: string;
    title: string;
    icon: ReactNode;
    currentIcon: ReactNode;
    badge?: number;
    content: ReactNode;
  }[] = [
    {
      id: "page",
      label: onCharacter
        ? t("game.character", "Character")
        : t("game.overview", "Overview"),
      title: onCharacter
        ? t("character.character-sidebar.header", "Character")
        : t("game.overview-sidebar.header", "Game Overview"),
      icon: onCharacter ? <UserIcon /> : <UsersThreeIcon />,
      currentIcon: onCharacter ? (
        <UserIcon weight="fill" />
      ) : (
        <UsersThreeIcon weight="fill" />
      ),
      content: <Outlet />,
    },
    {
      id: "notes",
      label: t("game.notes", "Notes"),
      title: t("game.notes", "Notes"),
      icon: <FileTextIcon />,
      currentIcon: <FileTextIcon weight="fill" />,
      content: <NotesSection />,
    },
    {
      id: "moves",
      label: t("character.reference-sidebar-moves", "Moves"),
      title: t("character.reference-sidebar-moves", "Moves"),
      icon: <HandFistIcon />,
      currentIcon: <HandFistIcon weight="fill" />,
      content: <MoveTree />,
    },
    {
      id: "oracles",
      label: t("character.reference-sidebar-oracles", "Oracles"),
      title: t("character.reference-sidebar-oracles", "Oracles"),
      icon: <DiceFiveIcon />,
      currentIcon: <DiceFiveIcon weight="fill" />,
      content: <OracleTree />,
    },
    {
      id: "log",
      label: t("game.log", "Log"),
      title: t("character.reference-sidebar-game-log", "Game Log"),
      icon: <ChatsCircleIcon />,
      currentIcon: <ChatsCircleIcon weight="fill" />,
      badge: gameType !== GameType.Solo && unread > 0 ? unread : undefined,
      content: <GameLog open={section === "log"} />,
    },
  ];

  // Focus stays on the bar, as on a native tab bar, so the new section is
  // announced. Its heading can be jumped to (tabIndex -1) from there.
  const select = (id: PhoneSection) => {
    if (id !== section) {
      const chosen = sections.find((item) => item.id === id);
      if (chosen) {
        announce(
          chosen.badge
            ? t(
                "game.section-announcement-unread",
                "{{section}}, {{count}} unread",
                {
                  section: chosen.title,
                  count: chosen.badge,
                },
              )
            : chosen.title,
        );
      }
    }
    setSection(id);
  };

  const items: MobileNavItem[] = sections.map((item) => ({
    id: item.id,
    label: item.label,
    icon: item.icon,
    currentIcon: item.currentIcon,
    current: item.id === section,
    badge: item.badge,
    onSelect: () => select(item.id),
  }));

  return (
    <Flex direction="column" flex="1 1 auto" minHeight="0">
      {banner}
      {sections.map((item) => {
        const withPage = item.id === "notes";
        return (
          <Box
            as="section"
            key={item.id}
            aria-labelledby={`game-phone-${item.id}-heading`}
            hidden={item.id !== section}
            // The notes grow with the page. They are a grid so the open tab,
            // whose height is a share of the section's, still fills the
            // screen below a short note.
            display={withPage ? "grid" : "flex"}
            gridTemplateColumns={withPage ? "minmax(0, 1fr)" : undefined}
            flexDirection="column"
            flex={withPage ? "1 0 auto" : "1 1 auto"}
            minHeight={withPage ? undefined : "0"}
            overflowY={withPage ? undefined : "auto"}
            css={{ "&[hidden]": { display: "none" } }}
          >
            <VisuallyHidden>
              <h2 id={`game-phone-${item.id}-heading`} tabIndex={-1}>
                {item.title}
              </h2>
            </VisuallyHidden>
            <ErrorBoundary>{item.content}</ErrorBoundary>
          </Box>
        );
      })}
      {/* Kept at the foot of the screen while the notes scroll the page,
          and at the end of the page while a note is edited with the
          keyboard up. */}
      <Box
        position="sticky"
        bottom="0"
        zIndex="sticky"
        flex="none"
        className={unstickWhileKeyboardOpen}
      >
        <RecentRollsDock />
        <MobileNav label={t("game.sections", "Game Sections")} items={items} />
      </Box>
    </Flex>
  );
}
