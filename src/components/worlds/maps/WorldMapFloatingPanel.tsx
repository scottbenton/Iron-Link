import { ComponentProps, ReactNode } from "react";

import { HStack } from "ui/primitives";

export interface WorldMapFloatingPanelProps
  extends Pick<
    ComponentProps<"div">,
    "role" | "aria-label" | "aria-labelledby"
  > {
  children: ReactNode;
}

// A small card floating over the map, top left, for the tool in hand.
export function WorldMapFloatingPanel(props: WorldMapFloatingPanelProps) {
  const { children, ...rest } = props;
  return (
    <HStack
      {...rest}
      gap="2"
      paddingInline="3"
      paddingBlock="1"
      flexWrap="wrap"
      // Room for a finger on a touch screen.
      minHeight={{ base: "36px", _touch: "44px" }}
      maxWidth="100%"
      background="bg.surface"
      color="fg.default"
      borderWidth="1px"
      borderStyle="solid"
      borderColor="border.default"
      borderRadius="md"
      boxShadow="popover"
    >
      {children}
    </HStack>
  );
}
