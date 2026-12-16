import { ReactNode } from "react";

import { Box } from "ui/primitives";

export interface PlanetFrameProps {
  size: number;
  children?: ReactNode;
}

// The dark square a generated planet is drawn on, shaped like an entry's
// image. The square is at most as wide as the space it is given, so a planet
// always fits its box; the planet inside scales with the square.
export function PlanetFrame(props: PlanetFrameProps) {
  const { size, children } = props;
  return (
    <Box
      data-generated-planet=""
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      maxWidth="100%"
      aspectRatio="1"
      overflow="hidden"
      borderRadius="md"
      bg="gray.950"
      style={{ width: size }}
    >
      {children}
    </Box>
  );
}
