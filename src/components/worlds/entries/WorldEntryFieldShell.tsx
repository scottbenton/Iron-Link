import { ReactNode, useId } from "react";

import { Text } from "ui/components/Text";
import { Stack } from "ui/primitives";

// A read-only field of an entry: its label above its value, as a group named
// by the label. Editable fields are library fields with the same label.
export function WorldEntryFieldShell(props: {
  label: string;
  children: ReactNode;
}) {
  const { label, children } = props;
  const labelId = useId();

  return (
    <Stack role="group" aria-labelledby={labelId} gap="0.5" minWidth={0}>
      <Text
        id={labelId}
        as="div"
        variant="caption"
        color="muted"
        weight="medium"
      >
        {label}
      </Text>
      {children}
    </Stack>
  );
}
