import { PropsWithChildren, ReactNode, useId } from "react";

import { useHeadingComponent } from "ui/components/HeadingOffset";
import { Text } from "ui/components/Text";
import { SectionHeading } from "ui/layout";
import { Box, Stack } from "ui/primitives";

export interface WorldSettingsSectionProps extends PropsWithChildren {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  danger?: boolean;
}

// A settings group under a banded heading, sized for the narrow Notes column
// as well as the standalone page.
export function WorldSettingsSection(props: WorldSettingsSectionProps) {
  const { title, description, action, danger, children } = props;
  const headingComponent = useHeadingComponent(2);
  const headingId = useId();

  return (
    <Box as="section" aria-labelledby={headingId}>
      <SectionHeading
        id={headingId}
        as={headingComponent}
        title={
          danger ? (
            <Box as="span" color="danger.fg">
              {title}
            </Box>
          ) : (
            title
          )
        }
        actions={action}
      />
      <Stack gap="4" paddingBlockStart="3">
        {description && (
          <Text variant="bodySm" color="muted">
            {description}
          </Text>
        )}
        {children}
      </Stack>
    </Box>
  );
}
