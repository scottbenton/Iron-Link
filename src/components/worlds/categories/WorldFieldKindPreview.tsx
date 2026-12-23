import { useTranslation } from "react-i18next";

import { Chip } from "ui/components/Chip";
import { Text } from "ui/components/Text";
import { TextField } from "ui/components/TextField";
import { Box, HStack, Stack } from "ui/primitives";

import { IconColors, type IconDefinition } from "types/Icon.type";

import type { WorldFieldKind } from "lib/worldFieldRules";

import { WorldCategoryIcon } from "./WorldCategoryIcon";

// A Locations icon from the setting defaults (Sundered Isles).
const PREVIEW_CATEGORY_ICON: IconDefinition = {
  key: "GiCompass",
  color: IconColors.Green,
};

export interface WorldFieldKindPreviewProps {
  kind: WorldFieldKind;
}

// A small sample of the control an entry gets for this kind of field. It is
// built from the real components so it follows the theme and translation, and
// it is inert: the card around it is the only thing to interact with.
export function WorldFieldKindPreview(props: WorldFieldKindPreviewProps) {
  const { kind } = props;
  const { t } = useTranslation();
  let preview;
  switch (kind) {
    case "text":
      preview = (
        <TextField
          size="sm"
          readOnly
          tabIndex={-1}
          value={t("worlds.fields.preview-text", "Brinehold")}
        />
      );
      break;
    case "optionList":
      preview = (
        <HStack flexWrap="wrap" gap="1">
          <Chip size="sm" variant="soft" tone="accent">
            {t("worlds.fields.preview-option-1", "Settlement")}
          </Chip>
          <Chip size="sm">{t("worlds.fields.preview-option-2", "Ruin")}</Chip>
          <Chip size="sm">{t("worlds.fields.preview-option-3", "Wilds")}</Chip>
        </HStack>
      );
      break;
    case "linkedEntry":
      // An entry from another category, not a text box: the category's icon,
      // the entry's name, and where it lives.
      preview = (
        <HStack
          gap="2"
          paddingInline="2"
          paddingBlock="1.5"
          borderWidth="1px"
          borderStyle="solid"
          borderColor="border.default"
          borderRadius="md"
          background="bg.surface"
        >
          <WorldCategoryIcon icon={PREVIEW_CATEGORY_ICON} />
          <Stack gap="0" minWidth="0">
            <Text variant="bodySm" weight="semibold" truncate>
              {t("worlds.fields.preview-entry", "Thornwatch")}
            </Text>
            <Text variant="caption" color="muted" truncate>
              {t("worlds.fields.preview-entry-category", "Locations")}
            </Text>
          </Stack>
        </HStack>
      );
      break;
  }
  return (
    <Box
      inert
      aria-hidden
      width="100%"
      marginBlockStart="3"
      pointerEvents="none"
    >
      {preview}
    </Box>
  );
}
