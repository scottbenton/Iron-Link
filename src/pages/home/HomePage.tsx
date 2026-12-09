import { useAppColorMode } from "components/Layout/AppSettingsMenu/useAppColorMode";

import { useColorTokenTransition } from "ui/hooks/useColorTokenTransition";
import { Box } from "ui/primitives";

import { useDocumentTitle } from "hooks/useDocumentTitle";
import {
  PageCategory,
  useSendPageViewEvent,
} from "hooks/useSendPageViewEvents";

import { ClosingCta } from "./components/ClosingCta";
import { GamesSection } from "./components/GamesSection";
import { HomeFooter } from "./components/HomeFooter";
import { HomeHero } from "./components/HomeHero";
import { HowToPlaySection } from "./components/HowToPlaySection";

/**
 * The front door. It carries its own top bar and footer in place of the
 * app's navigation, and the tab keeps the app's name alone.
 */
export default function HomePage() {
  useSendPageViewEvent(PageCategory.Home);
  useDocumentTitle();

  // Turns light and dark over slowly, in step with the hero's sunrise.
  const { colorMode } = useAppColorMode();
  useColorTokenTransition(colorMode);

  return (
    // The container (`home`) every part of the page measures.
    <Box
      css={{
        containerType: "inline-size",
        containerName: "home",
        flex: "1 1 auto",
        background: "bg.canvas",
        color: "fg.default",
        fontFamily: "body",
        overflowX: "clip",
      }}
    >
      <HomeHero />
      <HowToPlaySection />
      <GamesSection />
      <ClosingCta />
      <HomeFooter />
    </Box>
  );
}
