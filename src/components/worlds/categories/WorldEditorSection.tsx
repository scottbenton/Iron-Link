import { PropsWithChildren, ReactNode, useId } from "react";

import { useHeadingComponent } from "ui/components/HeadingOffset";
import { SectionHeading } from "ui/layout";
import { Box, Stack } from "ui/primitives";

export interface WorldEditorSectionProps extends PropsWithChildren {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}

// Heading for a group of controls inside an editor dialog or a category's
// settings.
export function WorldEditorSection(props: WorldEditorSectionProps) {
  const { title, description, action, children } = props;
  const headingComponent = useHeadingComponent(3);
  const headingId = useId();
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
