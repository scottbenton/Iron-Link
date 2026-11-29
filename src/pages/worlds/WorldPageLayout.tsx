import {
  CSSProperties,
  ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";

import { useFillShell } from "components/Layout/useFillShell";
import { WorldViewHeaderActionContext } from "components/worlds/worldViewHeaderActionContext";

import { Button } from "ui/components/Button";
import { IconButton } from "ui/components/IconButton";
import { SectionTab, SectionTabList, TabPanel, Tabs } from "ui/components/Tabs";
import { useElementWidth } from "ui/hooks/useElementWidth";
import { useIsMobile } from "ui/hooks/useIsMobile";
import { BookOpenIcon, XIcon } from "ui/icons";
import { GamePageFrame } from "ui/layout";
import { Box, Flex } from "ui/primitives";

import {
  WORLD_REFERENCE_WIDTH,
  getWorldReferencePlacement,
} from "lib/worldReference";

type WorldPageTab = "world" | "reference";

export interface WorldPageLayoutProps {
  world: ReactNode;
  // Renders the Reference column's contents. headingAction goes beside its
  // heading; hideHeading is set on phones, where a tab names the panel.
  reference: (options: {
    headingId: string;
    headingAction?: ReactNode;
    hideHeading?: boolean;
  }) => ReactNode;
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

// The Worlds page: the world in a Notes-like pane with Reference beside it.
// Reference is docked whenever the page has room for it; when it does not, a
// Reference button at the end of the breadcrumb row opens it over the world.
// That reads the page's own width, not the window's. Like a game page, the
// world sits on a sheet no wider than 1440px. Phones get World and Reference
// tabs instead.
export function WorldPageLayout(props: WorldPageLayoutProps) {
  const { world, reference } = props;
  const { t } = useTranslation();

  const isMobile = useIsMobile();
  // Beside a phone the world and Reference scroll on their own, so the page
  // fills the screen. Phone tabs scroll with the page.
  useFillShell(!isMobile);
  const [pageRef, pageWidth] = useElementWidth<HTMLDivElement>();
  const placement = getWorldReferencePlacement(pageWidth);

  const [tab, setTab] = useState<WorldPageTab>("world");
  const [referenceOpen, setReferenceOpen] = useState(false);

  const id = useId();
  const headingId = `${id}-reference-heading`;
  const panelId = `${id}-reference`;
  const toggleRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Reference opened over the world, then given room, docks instead.
  useEffect(() => {
    if (placement === "docked") setReferenceOpen(false);
  }, [placement]);

  const closeReference = () => {
    setReferenceOpen(false);
    toggleRef.current?.focus();
  };

  if (isMobile) {
    return (
      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as WorldPageTab)}
        css={{ display: "flex", flexDirection: "column", flexGrow: 1 }}
      >
        <SectionTabList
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
          {reference({ headingId, hideHeading: true })}
        </TabPanel>
      </Tabs>
    );
  }

  const docked = placement === "docked";
  // Without room, Reference opens over the world from a toggle at the end of
  // the breadcrumb row.
  const toggle = docked ? null : (
    <Button
      ref={toggleRef}
      size="sm"
      variant="ghost"
      startIcon={<BookOpenIcon />}
      aria-expanded={referenceOpen}
      aria-controls={panelId}
      onClick={() => {
        if (referenceOpen) {
          setReferenceOpen(false);
        } else {
          setReferenceOpen(true);
          requestAnimationFrame(() => closeButtonRef.current?.focus());
        }
      }}
    >
      {t("game.reference", "Reference")}
    </Button>
  );

  return (
    <GamePageFrame fill>
      <Box
        ref={pageRef}
        position="relative"
        flexGrow="1"
        minHeight="0"
        display="grid"
        // The docked column's width is a constant shared with the placement
        // rule, so it is set as a variable rather than a literal.
        style={
          {
            "--world-reference-width": `${WORLD_REFERENCE_WIDTH}px`,
          } as CSSProperties
        }
        gridTemplateColumns={
          docked
            ? "minmax(0, 1fr) var(--world-reference-width)"
            : "minmax(0, 1fr)"
        }
      >
        <Flex
          direction="column"
          minWidth="0"
          minHeight="0"
          // The frame draws the sheet's outer edges; a docked Reference gets
          // a line between it and the world.
          css={{
            borderInlineEnd: docked
              ? "1px solid token(colors.border.default)"
              : undefined,
          }}
        >
          <WorldViewHeaderActionContext.Provider value={toggle}>
            {world}
          </WorldViewHeaderActionContext.Provider>
        </Flex>

        <Box
          id={panelId}
          role={docked ? undefined : "region"}
          aria-labelledby={headingId}
          hidden={!docked && !referenceOpen}
          onKeyDown={(event) => {
            if (!docked && event.key === "Escape") {
              event.stopPropagation();
              closeReference();
            }
          }}
          display="flex"
          flexDirection="column"
          minHeight="0"
          overflow="hidden"
          bg="bg.muted"
          // Panda reads these at build time, so each is a literal.
          css={{
            "&[hidden]": { display: "none" },
            gridColumn: docked ? "2" : undefined,
            gridRow: docked ? "1" : undefined,
            position: docked ? undefined : "absolute",
            insetBlock: docked ? undefined : "0",
            insetInlineEnd: docked ? undefined : "0",
            width: docked ? undefined : "var(--world-reference-width)",
            maxWidth: docked ? undefined : "100%",
            zIndex: docked ? undefined : "calc(token(zIndex.sticky) + 1)",
            borderInlineStart: docked
              ? undefined
              : "1px solid token(colors.border.control)",
            boxShadow: docked ? undefined : "float",
          }}
        >
          {reference({
            headingId,
            headingAction: docked ? undefined : (
              <IconButton
                ref={closeButtonRef}
                label={t("worlds.page.hide-reference", "Hide Reference")}
                size="sm"
                onClick={closeReference}
              >
                <XIcon />
              </IconButton>
            ),
          })}
        </Box>
      </Box>
    </GamePageFrame>
  );
}
