import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { Button } from "ui/components/Button";
import { PlusIcon } from "ui/icons";
import { Stack } from "ui/primitives";

import type { WorldFieldRule } from "lib/worldFieldRules";

import type { IWorldFieldDefinition } from "services/worldFieldDefinitions.service";

import { WorldConfigurationSortList } from "./WorldConfigurationSortList";
import { WorldEditorSection } from "./WorldEditorSection";
import { WorldFieldRuleEditor } from "./WorldFieldRuleEditor";
import { WorldSortableFieldRule } from "./WorldSortableFieldRule";

export interface WorldFieldRulesEditorProps {
  worldId: string;
  rules: WorldFieldRule[];
  fields: IWorldFieldDefinition[];
  /** Whether conditions may read Guide-only fields; otherwise they are listed but disabled. */
  allowGuideOnlySources: boolean;
  disabled: boolean;
  readOnly: boolean;
  allowOracleBinding: boolean;
  invalidCondition: boolean;
  invalidRuleLabel: boolean;
  onChange: (rules: WorldFieldRule[]) => void;
}

/** A field's conditional rules: an ordered, sortable list of rule editors. */
export function WorldFieldRulesEditor(props: WorldFieldRulesEditorProps) {
  const {
    worldId,
    rules,
    fields,
    allowGuideOnlySources,
    disabled,
    readOnly,
    allowOracleBinding,
    invalidCondition,
    invalidRuleLabel,
    onChange,
  } = props;
  const { t } = useTranslation();
  // UI identities survive edits/reorders but never become part of persisted rules.
  const nextId = useRef(rules.length);
  const [ids, setIds] = useState(() =>
    rules.map((_, index) => `rule-${index}`),
  );
  return (
    <WorldEditorSection
      title={t("worlds.fields.rules", "Conditional rules")}
      description={
        rules.length === 0
          ? t(
              "worlds.fields.rules-empty",
              "Change this field on entries that match conditions.",
            )
          : t(
              "worlds.fields.rules-order",
              "Checked from top to bottom. The first rule that matches overrides the settings above.",
            )
      }
      action={
        !readOnly && (
          <Button
            size="sm"
            startIcon={<PlusIcon />}
            disabled={disabled || rules.length >= 64}
            onClick={() => {
              onChange([...rules, { conditions: [] }]);
              setIds([...ids, `rule-${nextId.current++}`]);
            }}
          >
            {t("worlds.fields.add-rule", "Add rule")}
          </Button>
        )
      }
    >
      {invalidRuleLabel && (
        <Alert role="alert" tone="warning">
          {t(
            "worlds.fields.invalid-rule-label",
            "Enter a label for every enabled label override, or turn off the override.",
          )}
        </Alert>
      )}
      {invalidCondition && (
        <Alert role="alert" tone="warning">
          {t(
            "worlds.fields.invalid-conditions",
            "Every rule needs at least one valid condition. Choose the missing source, ancestor selector, or value before saving.",
          )}
        </Alert>
      )}
      {rules.length > 0 && (
        <Stack gap="2">
          <WorldConfigurationSortList
            items={rules.map((rule, index) => ({ id: ids[index], rule }))}
            getLabel={({ id }) =>
              t("worlds.fields.rule-number", "Rule {{number}}", {
                number: ids.indexOf(id) + 1,
              })
            }
            onReorder={(next) => {
              if (disabled) return;
              onChange(next.map((id) => rules[ids.indexOf(id)]));
              setIds(next);
            }}
            renderItem={({ id, rule }, index) => (
              <WorldSortableFieldRule
                key={id}
                id={id}
                index={index}
                readOnly={readOnly}
                disabled={disabled}
                onRemove={() => {
                  onChange(rules.filter((_, i) => i !== index));
                  setIds(ids.filter((_, i) => i !== index));
                }}
              >
                <WorldFieldRuleEditor
                  worldId={worldId}
                  rule={rule}
                  fields={fields}
                  allowGuideOnlySources={allowGuideOnlySources}
                  index={index}
                  disabled={disabled}
                  allowOracleBinding={allowOracleBinding}
                  onChange={(next) =>
                    onChange(
                      rules.map((item, i) => (i === index ? next : item)),
                    )
                  }
                />
              </WorldSortableFieldRule>
            )}
          />
        </Stack>
      )}
    </WorldEditorSection>
  );
}
