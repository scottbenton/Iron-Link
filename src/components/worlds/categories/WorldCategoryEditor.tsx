import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { Button } from "ui/components/Button";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogHeader,
} from "ui/components/Dialog";
import { TextField } from "ui/components/TextField";
import { HStack, Stack } from "ui/primitives";

import { IconDefinition } from "types/Icon.type";

import { WorldCategoryCapabilities } from "./WorldCategoryCapabilities";
import { WorldCategoryIconPicker } from "./WorldCategoryIconPicker";
import { getEditorErrorMessage } from "./categoryEditor.utils";

export interface CategoryDraft {
  name: string;
  icon: IconDefinition;
  supportsHierarchy: boolean;
  supportsMap: boolean;
  supportsBonds: boolean;
}

// Creates a category. Existing categories are edited inline in settings.
export interface WorldCategoryEditorProps {
  onSave: (draft: CategoryDraft) => Promise<void>;
  onClose: () => void;
}

export function WorldCategoryEditor(props: WorldCategoryEditorProps) {
  const { onSave, onClose } = props;
  const { t } = useTranslation();
  const [draft, setDraft] = useState<CategoryDraft>({
    name: "",
    icon: { key: null, color: null },
    supportsHierarchy: false,
    supportsMap: false,
    supportsBonds: false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const save = async () => {
    if (!draft.name.trim() || saving) return;
    setSaving(true);
    setError(undefined);
    try {
      await onSave({ ...draft, name: draft.name.trim() });
      onClose();
    } catch (cause) {
      setError(getEditorErrorMessage(cause));
    } finally {
      setSaving(false);
    }
  };
  const close = () => {
    if (!saving) onClose();
  };
  return (
    <Dialog open size="sm" onClose={close} onSubmit={save}>
      <DialogHeader title={t("worlds.categories.add", "Add category")} />
      <DialogBody>
        <Stack gap="6">
          {error && (
            <Alert role="alert" tone="danger">
              {error}
            </Alert>
          )}
          <HStack alignItems="flex-start" gap="4">
            <WorldCategoryIconPicker
              value={draft.icon}
              category={draft}
              onChange={(icon) =>
                setDraft({ ...draft, icon: icon ?? { key: null, color: null } })
              }
              disabled={saving}
            />
            <TextField
              autoFocus
              required
              label={t("worlds.categories.name", "Category name")}
              value={draft.name}
              onValueChange={(name) => setDraft({ ...draft, name })}
              disabled={saving}
              css={{ flex: "1 1 auto" }}
            />
          </HStack>
          <WorldCategoryCapabilities
            value={draft}
            disabled={saving}
            onChange={(changes) => setDraft({ ...draft, ...changes })}
          />
        </Stack>
      </DialogBody>
      <DialogActions>
        <Button variant="ghost" disabled={saving} onClick={close}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={saving}
          disabled={!draft.name.trim()}
        >
          {t("worlds.categories.create", "Create category")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
