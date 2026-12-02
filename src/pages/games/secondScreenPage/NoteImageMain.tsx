import { Card } from "ui/components/Card";
import { Text } from "ui/components/Text";
import { Box, Flex } from "ui/primitives";

interface NoteImageMainProps {
  url: string | undefined;
  label: string;
}

/**
 * A picture filling the screen with its label as the screen's heading, laid
 * over its foot: a note's image, a character's portrait, a world entry's
 * picture.
 */
export function NoteImageMain(props: NoteImageMainProps) {
  const { url, label } = props;

  return (
    <Box
      flex="1 1 auto"
      position="relative"
      overflow="hidden"
      css={{
        "& > img": {
          width: "100%",
          height: "100%",
          objectFit: "contain",
          objectPosition: "top",
        },
      }}
    >
      <img
        src={url}
        // The label is shown as the page heading below, so the image
        // doesn't repeat it.
        alt=""
      />
      {label.trim() && (
        // The wrapper places the label: a Card keeps its own
        // `position: relative` over a `css` override, which left the label
        // under the picture. A long label wraps rather than running off the
        // screen.
        <Flex position="absolute" insetX="4" bottom="4" justifyContent="center">
          <Card padding="sm" raised css={{ paddingX: "4", maxWidth: "full" }}>
            <Text variant="h1" as="h1" align="center">
              {label}
            </Text>
          </Card>
        </Flex>
      )}
    </Box>
  );
}
