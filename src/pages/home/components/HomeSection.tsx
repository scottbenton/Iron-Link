import { PropsWithChildren } from "react";

import { Box } from "ui/primitives";

import { HomeContent } from "./HomeContent";

export interface HomeSectionProps extends PropsWithChildren {
  /** The id of the section's `HomeSectionTitle`, which names it. */
  titleId: string;
}

/** A section of the home page, with the space above and below it. */
export function HomeSection(props: HomeSectionProps) {
  const { titleId, children } = props;
  return (
    <Box
      as="section"
      aria-labelledby={titleId}
      css={{ paddingBlock: "clamp(40px, 6cqi, 72px)" }}
    >
      <HomeContent>{children}</HomeContent>
    </Box>
  );
}
