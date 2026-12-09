import { PropsWithChildren } from "react";

import { Box } from "ui/primitives";

import { referencePageMaxWidth } from "pages/reference/data/referenceLayout";

/**
 * The centred column every part of the home page sits in: the Reference's
 * width and gutter, which the signed-out bar keeps to as well.
 */
export function HomeContent(props: PropsWithChildren) {
  return (
    <Box
      boxSizing="border-box"
      width="100%"
      maxWidth={referencePageMaxWidth}
      marginInline="auto"
      paddingInline="4"
    >
      {props.children}
    </Box>
  );
}
