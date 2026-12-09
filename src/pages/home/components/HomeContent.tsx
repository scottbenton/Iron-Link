import { PropsWithChildren } from "react";

import { Box } from "ui/primitives";

/** The centred column every part of the home page sits in. */
export function HomeContent(props: PropsWithChildren) {
  return (
    <Box
      css={{
        boxSizing: "border-box",
        width: "100%",
        maxWidth: "1160px",
        marginInline: "auto",
        paddingInline: "clamp(16px, 4cqi, 40px)",
      }}
    >
      {props.children}
    </Box>
  );
}
