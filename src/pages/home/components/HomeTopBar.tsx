import { SignedOutNav } from "components/Layout/SignedOutNav";

import { Box } from "ui/primitives";

import { HomeContent } from "./HomeContent";

/**
 * The signed-out navigation laid over the hero, which runs to the top of
 * the page, and lined up with the page's column.
 */
export function HomeTopBar() {
  return (
    <Box as="header" position="relative" zIndex="1">
      <HomeContent>
        <SignedOutNav signInVariant="ghost" />
      </HomeContent>
    </Box>
  );
}
