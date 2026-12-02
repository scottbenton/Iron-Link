import { PropsWithChildren, ReactNode, useId } from "react";

import { useHeadingComponent } from "ui/components/HeadingOffset";
import { Text } from "ui/components/Text";
import { SectionHeading } from "ui/layout";
import { Box, HStack, Stack } from "ui/primitives";

export interface WorldEditorSectionProps extends PropsWithChildren {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  /**
   * A small label heading instead of the muted band, for a group that sits
   * among a dialog's fields rather than starting a part of it.
   */
  quiet?: boolean;
}

// Heading for a group of controls inside an editor dialog or a category's
// settings.
export function WorldEditorSection(props: WorldEditorSectionProps) {
  const { title, description, action, quiet, children } = props;
  const headingComponent = useHeadingComponent(3);
  const headingId = useId();
  if (quiet) {
    return (
      <Box as="section" aria-labelledby={headingId}>
        <HStack justifyContent="space-between" gap="2" flexWrap="wrap">
          <Text id={headingId} variant="label" as={headingComponent}>
            {title}
          </Text>
          {action}
        </HStack>
        {description && (
          <Text variant="bodySm" color="muted">
            {description}
          </Text>
        )}
        <Stack gap="3" paddingBlockStart="1">
          {children}
        </Stack>
      </Box>
    );
  }
  return (
    <Box as="section" aria-labelledby={headingId}>
      <SectionHeading
        id={headingId}
        as={headingComponent}
        title={title}
        description={description}
        actions={action}
      />
      <Stack gap="4" paddingBlockStart="3">
        {children}
      </Stack>
    </Box>
  );
}
