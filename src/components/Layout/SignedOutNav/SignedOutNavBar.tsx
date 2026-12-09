import { Box } from "ui/primitives";

import { SignedOutNav } from "./SignedOutNav";

/**
 * The bar across the top of every page but the home page for someone who
 * is not signed in, at every width. It stays put while the page scrolls,
 * as the phone's nav bar does. The home page lays the same row over its
 * hero instead.
 */
export function SignedOutNavBar() {
  return (
    <Box
      as="header"
      css={{
        position: "sticky",
        top: 0,
        zIndex: "sticky",
        flex: "none",
        paddingInline: "4",
        paddingTop: "env(safe-area-inset-top, 0px)",
        background: "bg.surface",
        borderBottomWidth: "1px",
        borderBottomStyle: "solid",
        borderBottomColor: "border.default",
      }}
    >
      <SignedOutNav />
    </Box>
  );
}
