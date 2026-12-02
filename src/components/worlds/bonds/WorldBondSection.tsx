import { ReactNode, useId } from "react";

import { useHeadingComponent } from "ui/components/HeadingOffset";
import { Text } from "ui/components/Text";
import { Box, Stack } from "ui/primitives";

// A titled section of the entry page, headed at the level the page allows,
// like the entry's Notes heading below it.
export function WorldBondSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const headingComponent = useHeadingComponent(2);
  const titleId = useId();
  return (
    <Stack as="section" aria-labelledby={titleId} gap="2">
      <Box>
        <Text id={titleId} as={headingComponent} variant="label" color="muted">
          {title}
        </Text>
        {description && (
          <Text variant="bodySm" color="muted">
            {description}
          </Text>
        )}
      </Box>
      {children}
    </Stack>
  );
}
