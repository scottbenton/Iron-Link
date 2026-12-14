import { ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";

import { ErrorBoundary } from "components/ErrorBoundary";
import { useFillShell } from "components/Layout/useFillShell";

import { SectionTab, SectionTabList, TabPanel, Tabs } from "ui/components/Tabs";
import { useBreakpoint } from "ui/hooks/useBreakpoint";
import { useIsMobile } from "ui/hooks/useIsMobile";
import { DiceFiveIcon } from "ui/icons";
import { GameLayout } from "ui/layout";
import { Flex } from "ui/primitives";
import { hideWhileEditing } from "ui/styles/editingToolbar";

import { useGamePageLayoutStore } from "stores/gamePageLayout.store";

type WorldPageTab = "world" | "reference";

export interface WorldPageLayoutProps {
  world: ReactNode;
  // Renders the Reference column's contents. On phones a tab names the
  // panel, so `titled` asks for a screen reader h2; in a sidebar the panel
  // brings its own.
  reference: (options: { titled: boolean }) => ReactNode;
}

// Each tab panel fills the page below the tabs. Both stay mounted (a hidden
// panel only gets `hidden`), so switching keeps the Notes being edited and the
// oracle filter.
const tabPanelCss = {
  display: "flex",
  flexDirection: "column",
  flexGrow: 1,
  minHeight: 0,
  "&[hidden]": { display: "none" },
} as const;

// The Worlds page: the world with Reference beside it, laid out as a game
// page is, Reference in the end sidebar. It keeps the game page's Reference
// width and collapsed state, and as there, below 900px Reference stays on its
// rail and opens over the world. Phones get World and Reference tabs instead.
export function WorldPageLayout(props: WorldPageLayoutProps) {
  const { world, reference } = props;
  const { t } = useTranslation();

  const isMobile = useIsMobile();
  // Beside a phone the world and Reference scroll on their own, so the page
  // fills the screen. Phone tabs scroll with the page.
  useFillShell(!isMobile);
  const pinnable = useBreakpoint("greater-than", "md");
  const layout = useGamePageLayoutStore();

  const [tab, setTab] = useState<WorldPageTab>("world");

  if (isMobile) {
    return (
      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as WorldPageTab)}
        css={{ display: "flex", flexDirection: "column", flexGrow: 1 }}
      >
        {/* Steps aside while the Notes toolbar is pinned, so it is the only
            bar above the text. */}
        <SectionTabList
          className={hideWhileEditing}
          aria-label={t("worlds.page.tabs", "World page")}
          variant="underline"
          align="start"
          css={{ paddingInline: "4" }}
        >
          <SectionTab value="world">
            {t("worlds.page.world-tab", "World")}
          </SectionTab>
          <SectionTab value="reference">
            {t("game.reference", "Reference")}
          </SectionTab>
        </SectionTabList>
        <TabPanel value="world" keepMounted css={tabPanelCss}>
          {world}
        </TabPanel>
        <TabPanel value="reference" keepMounted css={tabPanelCss}>
          {reference({ titled: true })}
        </TabPanel>
      </Tabs>
    );
  }

  return (
    <GameLayout
      main={{
        id: "world",
        title: t("worlds.page.world-tab", "World"),
        // The destination's heading is the page's h1.
        untitled: true,
        // Fills the column, so the world keeps its breadcrumbs in place and
        // scrolls below them.
        content: (
          <Flex direction="column" height="full" minHeight="0">
            {world}
          </Flex>
        ),
      }}
      endSidebar={{
        panels: [
          {
            id: "reference",
            title: t("game.reference", "Reference"),
            // Oracles are all a world's Reference holds, so it wears their
            // icon rather than the game's Reference book.
            icon: <DiceFiveIcon />,
            content: (
              <ErrorBoundary>{reference({ titled: false })}</ErrorBoundary>
            ),
          },
        ],
        width: layout.referenceWidth,
        onWidthChange: layout.setReferenceWidth,
        collapsed: layout.referenceCollapsed,
        onCollapsedChange: layout.setReferenceCollapsed,
        pinnable,
      }}
    />
  );
}
