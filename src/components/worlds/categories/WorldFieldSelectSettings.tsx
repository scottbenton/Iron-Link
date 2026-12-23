import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { Combobox } from "ui/components/Combobox";
import { Select } from "ui/components/Select";
import { Stack } from "ui/primitives";

import {
  WORLD_FIELD_VALUE_MAX_LENGTH,
  getWorldFieldKind,
  normalizeWorldFieldOptions,
} from "lib/worldFieldRules";

import type { IWorldCategory } from "services/worldCategories.service";

import { WorldSettingCheckbox } from "../WorldSettingCheckbox";
import type { FieldDraft } from "./WorldFieldEditor";

export interface WorldFieldSelectSettingsProps {
  draft: FieldDraft;
  categories: IWorldCategory[];
  invalidTarget: boolean;
  // Set when entries store several values, so "Allow more than one" cannot be
  // turned off in place.
  multipleLockedReason?: string;
  // False once the dialog already offers to create a new field.
  offerCreateNew: boolean;
  disabled: boolean;
  onChange: (draft: FieldDraft) => void;
}

// An option is at most as long as a stored value.
const limitOptionLength = (input: HTMLInputElement | null) => {
  if (input) input.maxLength = WORLD_FIELD_VALUE_MAX_LENGTH;
};

// Settings for the two kinds stored as a Select: an option list's options and
// openness, a linked entry's category, and whether either holds several values.
export function WorldFieldSelectSettings(props: WorldFieldSelectSettingsProps) {
  const {
    draft,
    categories,
    invalidTarget,
    multipleLockedReason,
    offerCreateNew,
    disabled,
    onChange,
  } = props;
  const { t } = useTranslation();
  const kind = getWorldFieldKind(draft);
  const configuration = (changes: Partial<FieldDraft["configuration"]>) =>
    onChange({
      ...draft,
      configuration: { ...draft.configuration, ...changes },
    });
  const multiple = !!draft.configuration.multiple;
  const lockedOn = multiple && !!multipleLockedReason;
  const unavailable = !!draft.configuration.targetCategoryId && invalidTarget;
  return (
    <>
      {kind === "linkedEntry" && (
        <Select
          required
          label={t("worlds.fields.target-category", "Category")}
          placeholder={t("worlds.fields.choose-category", "Choose a category")}
          options={categories.map((category) => ({
            value: category.id,
            label: category.name,
          }))}
          value={
            categories.some(
              (category) =>
                category.id === draft.configuration.targetCategoryId,
            )
              ? (draft.configuration.targetCategoryId ?? null)
              : null
          }
          disabled={disabled}
          invalid={invalidTarget}
          error={
            unavailable
              ? t(
                  "worlds.fields.target-category-unavailable",
                  "This category is no longer available in this world. Choose another.",
                )
              : undefined
          }
          description={
            unavailable
              ? undefined
              : t(
                  "worlds.fields.target-category-help",
                  "Entries can link to entries in this category.",
                )
          }
          onValueChange={(targetCategoryId) => {
            if (targetCategoryId) configuration({ targetCategoryId });
          }}
        />
      )}
      <Stack gap="2">
        <WorldSettingCheckbox
          label={t("worlds.fields.allow-multiple", "Allow more than one")}
          description={
            kind === "optionList"
              ? t(
                  "worlds.fields.allow-multiple-options-help",
                  "Entries can pick several options.",
                )
              : t(
                  "worlds.fields.allow-multiple-links-help",
                  "Entries can link to several entries.",
                )
          }
          note={lockedOn ? multipleLockedReason : undefined}
          checked={multiple}
          disabled={disabled || lockedOn}
          onChange={(checked) => configuration({ multiple: checked })}
        >
          {/* Turning it off anyway leaves a draft only a new field can
              hold, so the editor then offers to create one. */}
          {lockedOn && offerCreateNew && !disabled && (
            <Button
              size="sm"
              variant="text"
              onClick={() => configuration({ multiple: false })}
            >
              {t("worlds.fields.create-new", "Create new field")}
            </Button>
          )}
        </WorldSettingCheckbox>
        {kind === "optionList" && (
          <WorldSettingCheckbox
            label={t("worlds.fields.allow-other", "Allow other values")}
            description={t(
              "worlds.fields.allow-other-help",
              "Entries can use values that aren't in the options. Values already used are offered on other entries too.",
            )}
            checked={!!draft.configuration.allowOther}
            disabled={disabled}
            onChange={(checked) => configuration({ allowOther: checked })}
          />
        )}
      </Stack>
      {kind === "optionList" && (
        <Combobox
          multiple
          freeText
          ref={limitOptionLength}
          label={t("worlds.fields.options", "Options")}
          description={t(
            "worlds.fields.options-help",
            "Press Enter to add an option.",
          )}
          options={[]}
          value={draft.configuration.suggestions}
          disabled={disabled}
          onValueChange={(options) =>
            configuration({
              suggestions: normalizeWorldFieldOptions(options),
            })
          }
        />
      )}
    </>
  );
}
