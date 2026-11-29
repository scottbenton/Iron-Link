import { useTranslation } from "react-i18next";

import { TextArea } from "ui/components/TextArea";

import type { OracleBinding } from "services/worldFieldDefinitions.service";

import { WorldOracleBindingPicker } from "../WorldOracleBindingPicker";
import { WorldSettingCheckbox } from "../WorldSettingCheckbox";
import { WorldEditorSection } from "./WorldEditorSection";
import type { FieldDraft } from "./WorldFieldEditor";

export interface WorldFieldFallbackEditorProps {
  worldId: string;
  draft: FieldDraft;
  // Only Text and option lists can roll from an oracle.
  allowOracleBinding: boolean;
  disabled: boolean;
  onChange: (draft: FieldDraft) => void;
}

export function WorldFieldFallbackEditor(props: WorldFieldFallbackEditorProps) {
  const { worldId, draft, allowOracleBinding, disabled, onChange } = props;
  const { t } = useTranslation();
  const configuration = (changes: Partial<FieldDraft["configuration"]>) =>
    onChange({
      ...draft,
      configuration: { ...draft.configuration, ...changes },
    });
  return (
    <WorldEditorSection
      title={t("worlds.fields.fallback", "Default behavior")}
      description={t(
        "worlds.fields.fallback-description",
        "Used when no rule matches. Rules inherit anything they don't override.",
      )}
    >
      <WorldSettingCheckbox
        label={t("worlds.fields.visible", "Visible")}
        checked={draft.configuration.visible}
        disabled={disabled}
        onChange={(checked) => configuration({ visible: checked })}
      />
      <TextArea
        label={t("worlds.fields.help-text", "Help text")}
        value={draft.configuration.helpText}
        minRows={1}
        disabled={disabled}
        description={t(
          "worlds.fields.help-text-description",
          "Guidance shown beneath this field on entries.",
        )}
        onValueChange={(helpText) => configuration({ helpText })}
      />
      {allowOracleBinding && (
        <WorldOracleBindingPicker
          worldId={worldId}
          value={draft.binding}
          disabled={disabled}
          onChange={(binding: OracleBinding | null) =>
            onChange({ ...draft, binding })
          }
        />
      )}
    </WorldEditorSection>
  );
}
