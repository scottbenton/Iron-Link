import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useTranslation } from "react-i18next";

import { IconButton } from "ui/components/IconButton";
import { ListItem, ListItemButton, ListItemText } from "ui/components/List";
import { DotsSixVerticalIcon, PencilSimpleIcon } from "ui/icons";
import { Box } from "ui/primitives";

import { IWorldFieldDefinition } from "services/worldFieldDefinitions.service";

import { getFieldTypeLabel } from "./categoryEditor.utils";

export interface WorldCategoryFieldRowProps {
  field: IWorldFieldDefinition;
  label: string;
  subtitle: boolean;
  canEdit: boolean;
  disabled: boolean;
  busy: boolean;
  onEdit: () => void;
}

// A field in a category's field list. The row opens the field editor, which
// its pencil shows; for editors, the handle at its start drags it, or moves
// it by keyboard.
export function WorldCategoryFieldRow(props: WorldCategoryFieldRowProps) {
  const { field, label, subtitle, canEdit, disabled, busy, onEdit } = props;
  const { t } = useTranslation();
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id, disabled: !canEdit || disabled });
  const editLabel = canEdit
    ? t("worlds.fields.edit-label", "Edit {{label}}", { label })
    : t("worlds.fields.view-label", "Configure {{label}}", { label });
  const dragLabel = t("worlds.fields.reorder-label", "Reorder {{label}}", {
    label,
  });
  const rules = field.configuration.rules.length;
  const details = [
    getFieldTypeLabel(t, field),
    rules === 1
      ? t("worlds.fields.rule-count-one", "1 rule")
      : rules > 1
        ? t("worlds.fields.rule-count", "{{count}} rules", { count: rules })
        : undefined,
    field.gmOnly ? t("worlds.fields.gm-badge", "Guide only") : undefined,
    subtitle ? t("worlds.fields.subtitle-badge", "Subtitle") : undefined,
  ].filter(Boolean);
  return (
    <ListItem
      ref={setNodeRef}
      aria-label={t("worlds.fields.field-group", "{{label}} field", { label })}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 1 : undefined,
      }}
      startAction={
        canEdit && (
          <IconButton
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            size="sm"
            label={dragLabel}
            disabled={disabled}
            css={{ cursor: "grab", touchAction: "none" }}
          >
            <DotsSixVerticalIcon />
          </IconButton>
        )
      }
    >
      {/* Lifts the row off the list while it is dragged. */}
      {isDragging && (
        <Box
          as="span"
          aria-hidden
          position="absolute"
          inset="0"
          zIndex="-1"
          bg="bg.surface"
          boxShadow="popover"
          borderRadius="inherit"
        />
      )}
      <ListItemButton
        aria-label={editLabel}
        disabled={busy || (canEdit && disabled)}
        onClick={onEdit}
      >
        <ListItemText
          primary={
            <Box as="span" overflowWrap="anywhere">
              {label}
            </Box>
          }
          secondary={details.join(" · ")}
        />
        {canEdit && (
          <Box
            as="span"
            display="flex"
            flex="none"
            color="fg.muted"
            aria-hidden
          >
            <PencilSimpleIcon />
          </Box>
        )}
      </ListItemButton>
    </ListItem>
  );
}
