import { PropsWithChildren } from "react";

import { Box } from "ui/primitives";

/** A section's title: one size for every section on the page. */
export function HomeSectionTitle(props: PropsWithChildren<{ id: string }>) {
  return (
    <Box
      as="h2"
      id={props.id}
      css={{
        margin: 0,
        fontFamily: "heading",
        fontWeight: "bold",
        fontSize:
          "clamp(token(fontSizes.2xl), 1.4rem + 2cqi, token(fontSizes.3xl))",
        lineHeight: "none",
        textWrap: "balance",
        color: "fg.default",
      }}
    >
      {props.children}
    </Box>
  );
}
