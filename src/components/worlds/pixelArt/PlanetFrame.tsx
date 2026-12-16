import { ReactNode, Ref } from "react";

import { Box } from "ui/primitives";

export interface PlanetFrameProps {
  size: number;
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

// The dark square a generated planet is drawn on, shaped like an entry's
// image. The square is at most as wide as the space it is given, so a planet
// always fits its box; the planet inside scales with the square.
export function PlanetFrame(props: PlanetFrameProps) {
  const { size, children, ref } = props;
  return (
    <Box
      ref={ref}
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
