import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { IconButton } from "ui/components/IconButton";
import { DotsSixVerticalIcon, TrashIcon } from "ui/icons";
import { Box, HStack } from "ui/primitives";

export interface WorldSortableFieldRuleProps {
  id: string;
  index: number;
  readOnly: boolean;
  disabled: boolean;
  onRemove: () => void;
  children: ReactNode;
}

/** One rule in the sortable list: its drag handle, editor and remove button. */
export function WorldSortableFieldRule(props: WorldSortableFieldRuleProps) {
  const { id, index, readOnly, disabled, onRemove, children } = props;
  const { t } = useTranslation();
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });
  const label = t("worlds.fields.reorder-rule", "Reorder rule {{number}}", {
    number: index + 1,
  });
  const removeLabel = t(
    "worlds.fields.remove-rule-named",
    "Remove rule {{number}}",
    {
      number: index + 1,
    },
  );
  return (
    <HStack
      ref={setNodeRef}
      alignItems="flex-start"
      gap="1"
      position="relative"
      role="group"
      aria-label={t("worlds.fields.rule-number", "Rule {{number}}", {
        number: index + 1,
      })}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 1 : undefined,
      }}
    >
      {!readOnly && (
        <IconButton
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          size="sm"
          label={label}
          disabled={disabled}
          // Centred on the rule's title row.
          css={{
            cursor: isDragging ? "grabbing" : "grab",
            touchAction: "none",
            mt: "2",
            _touch: { mt: "0" },
          }}
        >
          <DotsSixVerticalIcon />
        </IconButton>
      )}
      <Box flex="1" minWidth="0">
        {children}
      </Box>
      {!readOnly && (
        <IconButton
          size="sm"
          label={removeLabel}
          disabled={disabled}
          onClick={onRemove}
          css={{ mt: "2", _touch: { mt: "0" } }}
        >
          <TrashIcon />
        </IconButton>
      )}
    </HStack>
  );
}
