import { useId } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { RadioCard } from "ui/components/RadioCard";
import { Text } from "ui/components/Text";
import { HStack } from "ui/primitives";

import type { WorldFieldKind } from "lib/worldFieldRules";

import { WorldFieldKindPreview } from "./WorldFieldKindPreview";
import { getFieldKindHint, getFieldKindLabel } from "./categoryEditor.utils";

export interface WorldFieldTypeCardProps {
  kind: WorldFieldKind;
  selected: boolean;
  disabledReason?: string;
  onCreateNew?: () => void;
}

// One field kind: its name, hint and a live preview. A card that would lose
// stored values explains why and can offer to create a new field of that kind
// instead.
export function WorldFieldTypeCard(props: WorldFieldTypeCardProps) {
  const { kind, selected, disabledReason, onCreateNew } = props;
  const { t } = useTranslation();
  const reasonId = useId();
  const createLabelId = useId();
  return (
    <RadioCard
      value={kind}
      title={<span id={createLabelId}>{getFieldKindLabel(t, kind)}</span>}
      description={getFieldKindHint(t, kind)}
      disabled={!!disabledReason}
      describedBy={disabledReason ? [reasonId] : []}
      footer={
        disabledReason && (
          <HStack
            flexWrap="wrap"
            gap="2"
            paddingBlockStart="3"
            borderTopWidth="1px"
            borderTopStyle="solid"
            borderColor="border.subtle"
          >
            <Text
              id={reasonId}
              variant="bodySm"
              color="muted"
              css={{ flex: "1 1 auto" }}
            >
              {disabledReason}
            </Text>
            {onCreateNew && !selected && (
              <Button
                size="sm"
                variant="text"
                aria-describedby={createLabelId}
                onClick={onCreateNew}
              >
                {t("worlds.fields.create-new", "Create new field")}
              </Button>
            )}
          </HStack>
        )
      }
    >
      <WorldFieldKindPreview kind={kind} />
    </RadioCard>
  );
}
