import { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Radio, RadioGroup } from "ui/components/RadioGroup";
import { Stack } from "ui/primitives";

import { useSetAnnouncement } from "stores/appState.store";

import { EditPermissions, ReadPermissions } from "repositories/shared.types";

import {
  type EditPermissionRule,
  type PermissionOption,
  getCompatibleEditPermission,
  isEditPermissionWithinReadPermission,
} from "./permissionCompatibility";

export interface PermissionsSelectorProps {
  readOptions: PermissionOption<ReadPermissions>[];
  editOptions: PermissionOption<EditPermissions>[];
  readPermissions?: ReadPermissions;
  editPermissions?: EditPermissions;
  // Receives both permissions after every change, since a read change can
  // narrow the edit permission too.
  onChange: (permissions: {
    readPermissions?: ReadPermissions;
    editPermissions?: EditPermissions;
  }) => void;
  readHelperText?: ReactNode;
  editHelperText?: ReactNode;
  // Which edit permissions fit each read permission. By default, edit access
  // never reaches anyone who cannot read.
  isEditPermissionAllowed?: EditPermissionRule;
}

// Who can view and who can edit, where edit options that do not fit the
// chosen read permission are disabled, with a note saying why, and a read
// change narrows edit to fit and says so.
export function PermissionsSelector(props: PermissionsSelectorProps) {
  const {
    readOptions,
    editOptions,
    readPermissions,
    editPermissions,
    onChange,
    readHelperText,
    editHelperText,
    isEditPermissionAllowed = isEditPermissionWithinReadPermission,
  } = props;
  const { t } = useTranslation();
  const announce = useSetAnnouncement();

  const isEditOptionDisabled = (edit: EditPermissions) =>
    !!readPermissions && !isEditPermissionAllowed(readPermissions, edit);
  const limitNote = editOptions.some(({ value }) => isEditOptionDisabled(value))
    ? t(
        "permissions.edit-limited",
        "Options that would let someone edit what they cannot view are turned off.",
      )
    : undefined;

  const handleReadChange = (read: ReadPermissions) => {
    const nextEdit =
      editPermissions &&
      getCompatibleEditPermission(
        read,
        editPermissions,
        editOptions,
        isEditPermissionAllowed,
      );
    onChange({ readPermissions: read, editPermissions: nextEdit });
    const nextLabel = editOptions.find(
      ({ value }) => value === nextEdit,
    )?.label;
    if (nextEdit !== editPermissions && nextLabel) {
      announce(
        t("permissions.edit-narrowed", "Who can edit changed to {{option}}", {
          option: nextLabel,
        }),
      );
    }
  };

  return (
    <Stack gap="6">
      <RadioGroup<ReadPermissions>
        label={t("permissions.view", "Who can view?")}
        description={readHelperText}
        value={readPermissions}
        onValueChange={handleReadChange}
      >
        {readOptions.map((option) => (
          <Radio key={option.value} value={option.value} label={option.label} />
        ))}
      </RadioGroup>
      <RadioGroup<EditPermissions>
        label={t("permissions.edit", "Who can edit?")}
        description={
          editHelperText && limitNote ? (
            <>
              {editHelperText} {limitNote}
            </>
          ) : (
            (editHelperText ?? limitNote)
          )
        }
        value={editPermissions}
        onValueChange={(value) =>
          onChange({ readPermissions, editPermissions: value })
        }
      >
        {editOptions.map((option) => (
          <Radio
            key={option.value}
            value={option.value}
            label={option.label}
            disabled={isEditOptionDisabled(option.value)}
          />
        ))}
      </RadioGroup>
    </Stack>
  );
}
