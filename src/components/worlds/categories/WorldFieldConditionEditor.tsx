import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { IconButton } from "ui/components/IconButton";
import { Select } from "ui/components/Select";
import { XIcon } from "ui/icons";
import { Grid, HStack, Stack } from "ui/primitives";

import {
  type WorldFieldRule,
  canWorldFieldBeAncestorSelector,
  canWorldFieldBeConditionSource,
  doesWorldFieldConditionOperatorTakeValue,
  getWorldFieldConditionOperators,
} from "lib/worldFieldRules";

import { IWorldFieldDefinition } from "services/worldFieldDefinitions.service";

import { WorldFieldConditionValueInput } from "./WorldFieldConditionValueInput";
import {
  fieldChoiceLabel,
  getConditionOperatorLabel,
} from "./categoryEditor.utils";

type Condition = WorldFieldRule["conditions"][number];

export interface WorldFieldConditionEditorProps {
  condition: Condition;
  fields: IWorldFieldDefinition[];
  /** Whether Guide-only fields can be chosen; otherwise they are listed but disabled. */
  allowGuideOnlySources: boolean;
  disabled: boolean;
  onChange: (condition: Condition) => void;
  onRemove: () => void;
}

/**
 * One condition of a rule: where to read the value, which field, how to
 * compare it and with what, plus the ancestor to read from when it reads an
 * ancestor's value.
 */
export function WorldFieldConditionEditor(
  props: WorldFieldConditionEditorProps,
) {
  const {
    condition,
    fields,
    allowGuideOnlySources,
    disabled,
    onChange,
    onRemove,
  } = props;
  const { t } = useTranslation();
  const source = fields.find((field) => field.id === condition.fieldId);
  const selectable = fields.filter(canWorldFieldBeConditionSource);
  const selectors = fields.filter(canWorldFieldBeAncestorSelector);
  const selector = selectors.find(
    (field) => field.id === condition.ancestor?.fieldId,
  );
  const operators = source ? getWorldFieldConditionOperators(source) : [];
  const missingSource =
    !source ||
    (condition.source === "ancestor" &&
      !fields.some((field) => field.id === condition.ancestor?.fieldId));
  const missingField = t("worlds.fields.missing-field", "Missing field");
  const removeLabel = t("worlds.fields.remove-condition", "Remove condition");
  const isAvailable = (field: IWorldFieldDefinition) =>
    allowGuideOnlySources || !field.gmOnly;
  const guideOnlyHint = t(
    "worlds.fields.guide-only-source",
    "Guide-only field. Make this field Guide only to use it.",
  );
  const fieldOption = (field: IWorldFieldDefinition) => ({
    value: field.id,
    label: fieldChoiceLabel(field, fields, t),
    ...(!isAvailable(field) && { disabled: true, description: guideOnlyHint }),
  });
  return (
    <Stack gap="2">
      {missingSource && (
        <Alert tone="warning">
          {t(
            "worlds.fields.missing-reference",
            "Choose a source field. A referenced field is missing.",
          )}
        </Alert>
      )}
      <HStack alignItems="flex-end" gap="2">
        {/* Auto-fill keeps an empty track where a comparison takes no
            value, so the controls of every condition line up. */}
        <Grid
          flex="1"
          minWidth="0"
          gap="2"
          alignItems="start"
          gridTemplateColumns="repeat(auto-fill, minmax(160px, 1fr))"
        >
          <Select<Condition["source"]>
            label={t("worlds.fields.source", "Read value from")}
            options={[
              {
                value: "entry",
                label: t("worlds.fields.current-entry", "This entry"),
              },
              {
                value: "ancestor",
                label: t("worlds.fields.ancestor", "Nearest matching ancestor"),
              },
            ]}
            value={condition.source}
            disabled={disabled}
            onValueChange={(value) =>
              value &&
              onChange({
                ...condition,
                source: value,
                ancestor:
                  value === "ancestor"
                    ? {
                        fieldId: selectors.find(isAvailable)?.id ?? "",
                        value: "",
                      }
                    : undefined,
              })
            }
          />
          <Select
            label={t("worlds.fields.source-field", "Source field")}
            options={[
              ...(!source && condition.fieldId
                ? [{ value: condition.fieldId, label: missingField }]
                : []),
              ...selectable.map(fieldOption),
            ]}
            value={condition.fieldId || null}
            disabled={disabled}
            onValueChange={(fieldId) => {
              if (fieldId === null) return;
              const field = fields.find(
                (candidate) => candidate.id === fieldId,
              );
              const available = field
                ? getWorldFieldConditionOperators(field)
                : [];
              // Values are picked from the source's own options, so they never
              // carry over to another field.
              onChange({
                ...condition,
                fieldId,
                operator: available.includes(condition.operator)
                  ? condition.operator
                  : (available[0] ?? "isNotEmpty"),
                value: "",
              });
            }}
          />
          <Select<Condition["operator"]>
            label={t("worlds.fields.comparison", "Comparison")}
            options={[
              ...(!operators.includes(condition.operator)
                ? [
                    {
                      value: condition.operator,
                      label: getConditionOperatorLabel(t, condition.operator),
                      disabled: true,
                    },
                  ]
                : []),
              ...operators.map((operator) => ({
                value: operator,
                label: getConditionOperatorLabel(t, operator),
              })),
            ]}
            value={condition.operator}
            disabled={disabled}
            onValueChange={(operator) =>
              operator && onChange({ ...condition, operator })
            }
          />
          {doesWorldFieldConditionOperatorTakeValue(condition.operator) && (
            <WorldFieldConditionValueInput
              field={source}
              label={t("worlds.fields.comparison-value", "Comparison value")}
              value={condition.value ?? ""}
              disabled={disabled}
              onChange={(value) => onChange({ ...condition, value })}
            />
          )}
        </Grid>
        {!disabled && (
          <IconButton label={removeLabel} onClick={onRemove}>
            <XIcon />
          </IconButton>
        )}
      </HStack>
      {condition.source === "ancestor" && (
        <Grid
          gap="2"
          alignItems="start"
          gridTemplateColumns="repeat(auto-fill, minmax(220px, 1fr))"
          paddingInlineStart={{ base: "0", sm: "4" }}
          borderInlineStartWidth={{ base: "0", sm: "2px" }}
          borderInlineStartStyle="solid"
          borderColor="border.default"
        >
          <Select
            label={t(
              "worlds.fields.ancestor-selector",
              "Ancestor selector field",
            )}
            options={[
              ...(condition.ancestor?.fieldId && !selector
                ? [{ value: condition.ancestor.fieldId, label: missingField }]
                : []),
              ...selectors.map(fieldOption),
            ]}
            value={condition.ancestor?.fieldId || null}
            disabled={disabled}
            onValueChange={(fieldId) =>
              fieldId !== null &&
              onChange({
                ...condition,
                ancestor: { fieldId, value: "" },
              })
            }
          />
          <WorldFieldConditionValueInput
            field={selector}
            label={t(
              "worlds.fields.ancestor-value",
              "Ancestor selector equals",
            )}
            value={condition.ancestor?.value ?? ""}
            disabled={disabled}
            onChange={(value) =>
              onChange({
                ...condition,
                ancestor: {
                  fieldId: condition.ancestor?.fieldId ?? "",
                  value,
                },
              })
            }
          />
        </Grid>
      )}
    </Stack>
  );
}
