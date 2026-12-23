import { ReactNode } from "react";

import { GradientBox } from "ui/components/GradientBox";
import { Text } from "ui/components/Text";
import { Box, Flex, Stack } from "ui/primitives";

// The width of a step's ring, and the space between it and the words.
const RING = "14px";
const RING_GAP = "24px";
const RAIL = `calc(${RING} + ${RING_GAP})`;

export interface HowToPlayStepProps {
  title: string;
  body: ReactNode;
  /** The component that does what the step says. */
  children: ReactNode;
}

/**
 * One step of How to Play: its title and a sentence or two, and beside
 * them (under them on a narrow page) the component that does it.
 *
 * On a wide page a rail runs down the left of the steps, with a ring on it
 * at each title. Each step draws its own stretch of the rail down its full
 * height, the space under it included, so the stretches join into one
 * line. The first starts at its ring and the last stops at its own.
 */
export function HowToPlayStep(props: HowToPlayStepProps) {
  const { title, body, children } = props;
  return (
    <Box
      as="li"
      css={{
        position: "relative",
        display: "grid",
        gap: "5",
        paddingBlockEnd: "clamp(40px, 6cqi, 72px)",
        _last: { paddingBlockEnd: 0 },
        "@container home (min-width: 900px)": {
          gridTemplateColumns: "minmax(0, 5fr) minmax(0, 7fr)",
          columnGap: "16",
          alignItems: "start",
          paddingInlineStart: RAIL,
          _before: {
            content: '""',
            position: "absolute",
            insetInlineStart: `calc(${RING} / 2 - 1px)`,
            top: 0,
            bottom: 0,
            width: "2px",
            background: "border.default",
          },
          _first: { _before: { top: "12px" } },
          _last: { _before: { bottom: "auto", height: "12px" } },
        },
      }}
    >
      <Stack gap="2" maxWidth="28rem">
        <Flex
          alignItems="center"
          css={{
            "@container home (min-width: 900px)": {
              gap: RING_GAP,
              // Back over the rail, so the ring sits on the line.
              marginInlineStart: `calc(-1 * ${RAIL})`,
            },
          }}
        >
          <Box
            as="span"
            aria-hidden
            css={{
              display: "none",
              "@container home (min-width: 900px)": {
                position: "relative",
                zIndex: 1,
                display: "block",
                flex: "none",
                borderRadius: "full",
                // A halo in the page's colour, so the rail stops short of
                // the ring.
                boxShadow: "0 0 0 5px token(colors.bg.canvas)",
              },
            }}
          >
            <GradientBox as="span" radius="full">
              <Box
                as="span"
                css={{
                  display: "block",
                  width: `calc(${RING} - 4px)`,
                  height: `calc(${RING} - 4px)`,
                }}
              />
            </GradientBox>
          </Box>
          <Text variant="h2" as="h3">
            {title}
          </Text>
        </Flex>
        <Box
          as="p"
          css={{
            margin: 0,
            fontSize: "md",
            lineHeight: "relaxed",
            color: "fg.muted",
            textWrap: "pretty",
          }}
        >
          {body}
        </Box>
      </Stack>
      <Box minWidth="0">{children}</Box>
    </Box>
  );
}
