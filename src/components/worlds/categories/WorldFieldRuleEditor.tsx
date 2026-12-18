import { useTranslation } from "react-i18next";

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "ui/components/Accordion";
import { Button } from "ui/components/Button";
import { Divider } from "ui/components/Divider";
import { useHeadingComponent } from "ui/components/HeadingOffset";
import { Select } from "ui/components/Select";
import { Text } from "ui/components/Text";
import { TextArea } from "ui/components/TextArea";
import { TextField } from "ui/components/TextField";
import { PlusIcon } from "ui/icons";
import { Box, Stack } from "ui/primitives";

import { useWorldEntriesStore } from "stores/worldEntries.store";

import {
  type WorldFieldRule,
  canWorldFieldBeConditionSource,
  doesWorldFieldConditionOperatorTakeValue,
  getWorldFieldConditionOperators,
  isWorldFieldLinkedEntry,
} from "lib/worldFieldRules";

import { IWorldFieldDefinition } from "services/worldFieldDefinitions.service";

import { WorldOracleBindingPicker } from "../WorldOracleBindingPicker";
import { WorldFieldConditionEditor } from "./WorldFieldConditionEditor";
import { WorldFieldOverrideToggle } from "./WorldFieldOverrideToggle";
import {
  fieldChoiceLabel,
  getConditionOperatorLabel,
} from "./categoryEditor.utils";

export interface WorldFieldRuleEditorProps {
  worldId: string;
  rule: WorldFieldRule;
  fields: IWorldFieldDefinition[];
  /** Whether conditions may read Guide-only fields; otherwise they are listed but disabled. */
  allowGuideOnlySources: boolean;
  index: number;
  disabled: boolean;
  allowOracleBinding: boolean;
  onChange: (rule: WorldFieldRule) => void;
}

/**
 * One conditional rule, collapsed to a summary of its conditions. A new rule
 * with no conditions starts open.
 */
export function WorldFieldRuleEditor(props: WorldFieldRuleEditorProps) {
  const {
    worldId,
    rule,
    fields,
    allowGuideOnlySources,
    index,
    disabled,
    allowOracleBinding,
    onChange,
  } = props;
  const { t } = useTranslation();
  const partHeading = useHeadingComponent(5);
  const source = fields.find(
    (field) =>
      canWorldFieldBeConditionSource(field) &&
      (allowGuideOnlySources || !field.gmOnly),
  );
  // Linked entries compare entry IDs; the summary shows their names.
  const linkedIds = rule.conditions.flatMap((condition) => {
    const linked = (fieldId: string | undefined, value: string | undefined) =>
      value &&
      fields.some(
        (field) => field.id === fieldId && isWorldFieldLinkedEntry(field),
      )
        ? [value]
        : [];
    return [
      ...linked(condition.fieldId, condition.value),
      ...linked(condition.ancestor?.fieldId, condition.ancestor?.value),
    ];
  });
  const entryNames = useWorldEntriesStore((store) =>
    Object.fromEntries(
      linkedIds.map((id) => [id, store.entryState.entries[id]?.name]),
    ),
  );
  const displayValue = (value: string) =>
    value in entryNames
      ? (entryNames[value] ??
        t("worlds.fields.missing-entry", "Unavailable entry"))
      : value;
  const summary = rule.conditions
    .map((condition) => {
      const field = fields.find(
        (candidate) => candidate.id === condition.fieldId,
      );
      const label = field
        ? fieldChoiceLabel(field, fields, t)
        : t("worlds.fields.missing-field", "Missing field");
      const comparison = getConditionOperatorLabel(t, condition.operator);
      const ancestor =
        condition.source === "ancestor"
          ? t("worlds.fields.ancestor-summary", "Ancestor {{value}}: ", {
              value: displayValue(condition.ancestor?.value ?? ""),
            })
          : "";
      return `${ancestor}${label} ${comparison}${doesWorldFieldConditionOperatorTakeValue(condition.operator) ? ` “${displayValue(condition.value ?? "")}”` : ""}`;
    })
    .join(t("worlds.fields.condition-and", " and "));
  return (
    <Accordion defaultValue={rule.conditions.length === 0 ? ["rule"] : []}>
      <AccordionItem value="rule">
        <AccordionTrigger
          headingLevel={4}
          description={
            <Box as="span" overflowWrap="anywhere">
              {summary || t("worlds.fields.new-rule", "Choose conditions")}
            </Box>
          }
        >
          {t("worlds.fields.rule-number", "Rule {{number}}", {
            number: index + 1,
          })}
        </AccordionTrigger>
        <AccordionPanel>
          <Stack gap="4">
            <Box>
              <Text as={partHeading} variant="bodySm" weight="semibold">
                {t("worlds.fields.conditions", "When all of these match")}
              </Text>
              <Text variant="bodySm" color="muted">
                {t(
                  "worlds.fields.condition-field-help",
                  "Text and option list fields compare values, and fields that allow more than one check whether they contain a value. Guide-only sources require this field to be Guide only too.",
                )}
              </Text>
            </Box>
            <Stack gap="2">
              {rule.conditions.map((condition, conditionIndex) => (
                <Stack key={conditionIndex} gap="2">
                  {conditionIndex > 0 && <Divider subtle />}
                  <WorldFieldConditionEditor
                    condition={condition}
                    fields={fields}
                    allowGuideOnlySources={allowGuideOnlySources}
                    disabled={disabled}
                    onChange={(next) =>
                      onChange({
                        ...rule,
                        conditions: rule.conditions.map((item, i) =>
                          i === conditionIndex ? next : item,
                        ),
                      })
                    }
                    onRemove={() =>
                      onChange({
                        ...rule,
                        conditions: rule.conditions.filter(
                          (_, i) => i !== conditionIndex,
                        ),
                      })
                    }
                  />
                </Stack>
              ))}
            </Stack>
            {!disabled && (
              <Button
                size="sm"
                startIcon={<PlusIcon />}
                css={{ alignSelf: "flex-start" }}
                disabled={!source || rule.conditions.length >= 16}
                onClick={() =>
                  onChange({
                    ...rule,
                    conditions: [
                      ...rule.conditions,
                      {
                        source: "entry",
                        fieldId: source?.id ?? "",
                        operator: source
                          ? getWorldFieldConditionOperators(source)[0]
                          : "isNotEmpty",
                        value: "",
                      },
                    ],
                  })
                }
              >
                {t("worlds.fields.add-condition", "Add condition")}
              </Button>
            )}
            <Divider subtle />
            <Text as={partHeading} variant="bodySm" weight="semibold">
              {t("worlds.fields.matching-overrides", "Then")}
            </Text>
            <Select
              label={t("worlds.fields.rule-visibility", "Visibility")}
              options={[
                {
                  value: "inherit",
                  label: t("worlds.fields.use-fallback", "Use default"),
                },
                { value: "true", label: t("worlds.fields.visible", "Visible") },
                { value: "false", label: t("worlds.fields.hidden", "Hidden") },
              ]}
              value={
                rule.visible === undefined ? "inherit" : String(rule.visible)
              }
              disabled={disabled}
              css={{ maxWidth: "280px" }}
              onValueChange={(value) =>
                onChange({
                  ...rule,
                  visible:
                    value === "inherit" || value === null
                      ? undefined
                      : value === "true",
                })
              }
            />
            <WorldFieldOverrideToggle
              label={t("worlds.fields.override-label", "Use a different label")}
              checked={rule.label !== undefined}
              disabled={disabled}
              onToggle={(checked) =>
                onChange({ ...rule, label: checked ? "" : undefined })
              }
            >
              <TextField
                required
                label={t("worlds.fields.rule-label", "Rule label")}
                value={rule.label ?? ""}
                disabled={disabled}
                onValueChange={(label) => onChange({ ...rule, label })}
              />
            </WorldFieldOverrideToggle>
            <WorldFieldOverrideToggle
              label={t(
                "worlds.fields.override-help",
                "Use different help text",
              )}
              checked={rule.helpText !== undefined}
              disabled={disabled}
              onToggle={(checked) =>
                onChange({ ...rule, helpText: checked ? "" : undefined })
              }
            >
              <TextArea
                label={t("worlds.fields.rule-help", "Rule help text")}
                description={t(
                  "worlds.fields.help-override-help",
                  "Leave empty to show no help text.",
                )}
                value={rule.helpText ?? ""}
                disabled={disabled}
                onValueChange={(helpText) => onChange({ ...rule, helpText })}
              />
            </WorldFieldOverrideToggle>
            {allowOracleBinding && (
              <WorldFieldOverrideToggle
                label={t(
                  "worlds.fields.override-oracle",
                  "Use a different oracle",
                )}
                checked={rule.binding !== undefined}
                disabled={disabled}
                onToggle={(checked) =>
                  onChange({ ...rule, binding: checked ? null : undefined })
                }
              >
                <WorldOracleBindingPicker
                  worldId={worldId}
                  label={t("worlds.fields.rule-oracle", "Rule oracle")}
                  value={rule.binding ?? null}
                  disabled={disabled}
                  onChange={(binding) => onChange({ ...rule, binding })}
                />
              </WorldFieldOverrideToggle>
            )}
          </Stack>
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
