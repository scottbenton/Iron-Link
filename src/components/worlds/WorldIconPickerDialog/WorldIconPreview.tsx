import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { Text } from "ui/components/Text";
import { Box, Stack } from "ui/primitives";

import { IconDefinition } from "types/Icon.type";

import { WorldCategoryIcon } from "../categories/WorldCategoryIcon";

export interface WorldIconPreviewProps {
  value: IconDefinition;
  onRemove: () => void;
}

// The chosen icon at full size, with a way to clear it.
export function WorldIconPreview(props: WorldIconPreviewProps) {
  const { value, onRemove } = props;
  const { t } = useTranslation();
  return (
    <Stack gap="2" alignItems="center" flexShrink={0}>
      <Text as="div" variant="label" color="muted">
        {t("worlds.categories.icon-preview", "Preview")}
      </Text>
      {value.key ? (
        <WorldCategoryIcon icon={value} size="xlarge" />
      ) : (
        <Box
          width="72px"
          height="72px"
          borderRadius="md"
          borderWidth="1px"
          borderStyle="dashed"
          borderColor="border.default"
        />
      )}
      <Button
        variant="ghost"
        size="sm"
        disabled={!value.key}
        onClick={onRemove}
      >
        {t("worlds.categories.remove-icon", "Remove icon")}
      </Button>
    </Stack>
  );
}
