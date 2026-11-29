import deepEqual from "fast-deep-equal";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogDoneButton,
  DialogHeader,
} from "ui/components/Dialog";
import { TextField } from "ui/components/TextField";
import { TrashIcon } from "ui/icons";
import { Stack } from "ui/primitives";

import {
  canWorldFieldHaveOracleBinding,
  createWorldFieldConfiguration,
  getWorldFieldChangeBlocker,
  getWorldFieldKind,
  isWorldFieldLinkedEntry,
} from "lib/worldFieldRules";

import type { IWorldCategory } from "services/worldCategories.service";
import {
  IWorldFieldDefinition,
  OracleBinding,
  WorldFieldType,
} from "services/worldFieldDefinitions.service";

import { WorldSettingCheckbox } from "../WorldSettingCheckbox";
import { WorldEditorSection } from "./WorldEditorSection";
import { WorldFieldFallbackEditor } from "./WorldFieldFallbackEditor";
import { WorldFieldRulesEditor } from "./WorldFieldRulesEditor";
import { WorldFieldTypeSection } from "./WorldFieldTypeSection";
import {
  fieldChoiceLabel,
  getEditorErrorMessage,
  validateFieldDraft,
} from "./categoryEditor.utils";

export type FieldDraft = Pick<
  IWorldFieldDefinition,
  "label" | "type" | "gmOnly" | "configuration"
> & { binding: OracleBinding | null };

export interface WorldFieldEditorProps {
  worldId: string;
  field?: IWorldFieldDefinition;
  fields: IWorldFieldDefinition[];
  categories: IWorldCategory[];
  valueCount: number;
  // Entries storing more than one value in this field.
  multiValueCount: number;
  readOnly: boolean;
  onSave: (draft: FieldDraft, createNew: boolean) => Promise<void>;
  onClose: () => void;
  // Resolves true once the field is deleted; throws to show an error.
  onDelete?: () => Promise<boolean>;
}

export function WorldFieldEditor(props: WorldFieldEditorProps) {
  const {
    worldId,
    field,
    fields,
    categories,
    valueCount,
    multiValueCount,
    readOnly,
    onSave,
    onClose,
    onDelete,
  } = props;
  const { t } = useTranslation();
  const labelRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<FieldDraft>({
    label: field?.label ?? "",
    type: field?.type ?? WorldFieldType.Text,
    gmOnly: field?.gmOnly ?? false,
    binding: field?.binding ?? null,
    configuration: field?.configuration ?? createWorldFieldConfiguration(),
  });
  const initialDraft = useRef(draft).current;
  const hasChanges =
    !field || !deepEqual({ ...draft, label: draft.label.trim() }, initialDraft);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const disabled = readOnly || saving;
  const targetCategories = categories.filter(
    (category) => category.worldId === worldId,
  );
  const linkedEntry = isWorldFieldLinkedEntry(draft);
  const bindable = canWorldFieldHaveOracleBinding(draft);
  const invalidTarget =
    linkedEntry &&
    !targetCategories.some(
      (category) => category.id === draft.configuration.targetCategoryId,
    );
  const counts = { valueCount, multiValueCount };
  const blocker = field
    ? getWorldFieldChangeBlocker(field, draft, counts)
    : null;
  const incompatible = blocker !== null;
  const rules = draft.configuration.rules;
  const {
    sourceFields,
    invalidCondition,
    invalidRuleLabel,
    gmDependency,
    affected,
  } = validateFieldDraft(draft, fields, field?.id, incompatible);
  const selectableSources = sourceFields.filter(
    (source) => draft.gmOnly || !source.gmOnly,
  );
  const configuration = (changes: Partial<FieldDraft["configuration"]>) =>
    setDraft({
      ...draft,
      configuration: { ...draft.configuration, ...changes },
    });
  const save = async (createNew = false) => {
    if (!createNew && !hasChanges) return;
    setSaving(true);
    setError(undefined);
    try {
      await onSave({ ...draft, label: draft.label.trim() }, createNew);
      onClose();
    } catch (cause) {
      setError(getEditorErrorMessage(cause));
    } finally {
      setSaving(false);
    }
  };
  const [deleting, setDeleting] = useState(false);
  const remove = async () => {
    if (!onDelete) return;
    setDeleting(true);
    setError(undefined);
    try {
      if (await onDelete()) onClose();
    } catch (cause) {
      setError(getEditorErrorMessage(cause));
    } finally {
      setDeleting(false);
    }
  };
  const blocked =
    saving ||
    deleting ||
    !draft.label.trim() ||
    invalidCondition ||
    invalidRuleLabel ||
    invalidTarget ||
    gmDependency ||
    affected.length > 0;
  const close = () => {
    if (!saving) onClose();
  };
  return (
    // The rule editor needs the whole screen on phones.
    <Dialog
      open
      size="lg"
      fullScreenOnMobile
      initialFocus={readOnly ? undefined : labelRef}
      onClose={close}
    >
      <DialogHeader
        title={
          readOnly
            ? t("worlds.fields.view", "Field configuration")
            : field
              ? t("worlds.fields.edit", "Edit field")
              : t("worlds.fields.add", "Add field")
        }
      />
      <DialogBody>
        <Stack gap="8">
          {error && (
            <Alert role="alert" tone="danger">
              {error}
            </Alert>
          )}
          <WorldEditorSection title={t("worlds.fields.details", "Details")}>
            <TextField
              ref={labelRef}
              required
              label={t("worlds.fields.label", "Field label")}
              value={draft.label}
              disabled={disabled}
              onValueChange={(label) => setDraft({ ...draft, label })}
            />
            {incompatible && (
              <Alert role="alert" tone="warning">
                {blocker === "multipleValues"
                  ? t(
                      "worlds.fields.incompatible-multiple",
                      "{{count}} entries store more than one value in this field. Turning off Allow more than one cannot preserve them. Create a new field to keep the existing field and its values.",
                      { count: multiValueCount },
                    )
                  : blocker === "targetCategory"
                    ? t(
                        "worlds.fields.incompatible-category",
                        "This field has {{count}} stored values. Changing its category cannot preserve them. Create a new field to keep the existing field and its values.",
                        { count: valueCount },
                      )
                    : t(
                        "worlds.fields.incompatible-type",
                        "This field has {{count}} stored values. Changing its type cannot preserve them. Create a new field to keep the existing field and its values.",
                        { count: valueCount },
                      )}
              </Alert>
            )}
            <Stack gap="2">
              <WorldSettingCheckbox
                label={t("worlds.fields.gm-only", "Guide only")}
                description={t(
                  "worlds.fields.gm-only-help",
                  "Only guides can see this field. Changing this also changes who can see existing values.",
                )}
                checked={draft.gmOnly}
                disabled={disabled}
                onChange={(checked) => setDraft({ ...draft, gmOnly: checked })}
              />
              {getWorldFieldKind(draft) === "text" && (
                <WorldSettingCheckbox
                  label={t("worlds.fields.full-width", "Full width")}
                  description={t(
                    "worlds.fields.full-width-help",
                    "Give the value a whole row on entry pages, for long answers like a goal.",
                  )}
                  checked={!!draft.configuration.fullWidth}
                  disabled={disabled}
                  onChange={(checked) => {
                    // Off is stored as no option, as on new fields.
                    const next = { ...draft.configuration };
                    if (checked) next.fullWidth = true;
                    else delete next.fullWidth;
                    setDraft({ ...draft, configuration: next });
                  }}
                />
              )}
            </Stack>
            {gmDependency && (
              <Alert role="alert" tone="danger">
                {t(
                  "worlds.fields.gm-dependency",
                  "This field uses a Guide-only source. Make this field Guide only or choose another source.",
                )}
              </Alert>
            )}
            {affected.length > 0 && (
              <Alert role="alert" tone="danger">
                {t(
                  "worlds.fields.affected-dependents",
                  "This change would invalidate conditions in {{fields}}. Update their conditions or Guide visibility first.",
                  {
                    fields: affected
                      .map((dependent) =>
                        fieldChoiceLabel(dependent, fields, t),
                      )
                      .join(", "),
                  },
                )}
              </Alert>
            )}
          </WorldEditorSection>
          <WorldFieldTypeSection
            field={field}
            draft={draft}
            counts={counts}
            categories={targetCategories}
            invalidTarget={invalidTarget}
            disabled={disabled}
            readOnly={readOnly}
            onChange={setDraft}
          />
          <WorldFieldFallbackEditor
            worldId={worldId}
            draft={draft}
            allowOracleBinding={bindable}
            disabled={disabled}
            onChange={setDraft}
          />
          <WorldFieldRulesEditor
            worldId={worldId}
            rules={rules}
            fields={selectableSources}
            disabled={disabled}
            readOnly={readOnly}
            allowOracleBinding={bindable}
            invalidCondition={invalidCondition}
            invalidRuleLabel={invalidRuleLabel}
            onChange={(rules) => configuration({ rules })}
          />
        </Stack>
      </DialogBody>
      <DialogActions
        start={
          !readOnly &&
          onDelete && (
            <Button
              variant="ghost"
              startIcon={<TrashIcon />}
              disabled={saving}
              loading={deleting}
              onClick={remove}
            >
              {t("worlds.fields.delete", "Delete field")}
            </Button>
          )
        }
      >
        {readOnly ? (
          <DialogDoneButton />
        ) : (
          <>
            <Button variant="ghost" disabled={saving} onClick={close}>
              {t("common.cancel", "Cancel")}
            </Button>
            {incompatible ? (
              <Button
                variant="primary"
                disabled={blocked}
                loading={saving}
                onClick={() => save(true)}
              >
                {t("worlds.fields.create-new", "Create new field")}
              </Button>
            ) : (
              <Button
                variant="primary"
                disabled={blocked || !hasChanges}
                loading={saving}
                onClick={() => save()}
              >
                {t("common.save", "Save")}
              </Button>
            )}
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}
