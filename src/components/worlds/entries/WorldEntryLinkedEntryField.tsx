import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { Chip } from "ui/components/Chip";
import { Combobox } from "ui/components/Combobox";
import { Link } from "ui/components/Link";
import { Flex } from "ui/primitives";

import { useUID } from "stores/auth.store";
import { useWorldIsGuided, useWorldPermission } from "stores/world.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import {
  type ResolvedWorldFieldDefinition,
  WORLD_FIELD_VALUE_MAX_LENGTH,
} from "lib/worldFieldRules";

import { WorldPermission, isGuideEquivalent } from "repositories/shared.types";

import type { IWorldEntry } from "services/worldEntries.service";
import type { WorldFieldValue } from "services/worldEntryFieldValues.service";

import type { WorldNavigation } from "../worldNavigation";
import { WorldEntryFieldShell } from "./WorldEntryFieldShell";
import { useEmptyFieldText } from "./worldEntryFieldStrings";
import { getWorldFieldValueList } from "./worldEntryFieldValue";
import { getLinkedWorldEntryPermissions } from "./worldEntryPermissions";

// Links entries from the field's target category, shown as chips that open
// them. Links to entries this person cannot read stay hidden and are kept
// whenever the field saves. Anyone who can add entries can also create one
// by name and link it without leaving this entry.
export function WorldEntryLinkedEntryField(props: {
  entry: IWorldEntry;
  field: ResolvedWorldFieldDefinition;
  value: WorldFieldValue | null | undefined;
  canEdit: boolean;
  navigation: WorldNavigation;
  onSave: (value: WorldFieldValue | null) => void;
  onError: (cause: unknown) => void;
}) {
  const { entry, field, value, canEdit, navigation, onSave, onError } = props;
  const { t } = useTranslation();
  const uid = useUID();
  const permission = useWorldPermission();
  const guided = useWorldIsGuided();
  const createEntry = useWorldEntriesStore((store) => store.createEntry);
  const targetCategoryId = field.configuration.targetCategoryId ?? "";
  const targets = useWorldEntriesStore((store) =>
    Object.values(store.entryState.entries)
      .filter((target) => target.categoryId === targetCategoryId)
      .map((target) => ({ id: target.id, name: target.name }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  );
  const emptyText = useEmptyFieldText();
  const [inputValue, setInputValue] = useState("");
  const [creating, setCreating] = useState(false);

  const { names, shown, unseen } = useMemo(() => {
    const names: Record<string, string> = Object.fromEntries(
      targets.map((target) => [target.id, target.name]),
    );
    const linked = getWorldFieldValueList(value);
    return {
      names,
      shown: linked.filter((id) => id in names),
      unseen: linked.filter((id) => !(id in names)),
    };
  }, [targets, value]);
  const multiple = !!field.configuration.multiple;
  const canCreate =
    !!uid &&
    !!permission &&
    permission !== WorldPermission.None &&
    permission !== WorldPermission.Viewer;

  const linkProps = (id: string) =>
    navigation.getLinkProps({
      type: "entry",
      categoryId: targetCategoryId,
      entryId: id,
    });

  if (!canEdit) {
    return (
      <WorldEntryFieldShell label={field.label}>
        <Flex wrap="wrap" gap="1">
          {shown.map((id) => (
            <Chip
              key={id}
              size="sm"
              render={<LinkComponent {...linkProps(id)} />}
            >
              {names[id]}
            </Chip>
          ))}
        </Flex>
      </WorldEntryFieldShell>
    );
  }

  // A single link is replaced by the newest choice.
  const link = (chosen: string[]) => {
    if (multiple) onSave([...chosen, ...unseen]);
    else onSave(chosen.at(-1) ?? unseen[0] ?? null);
  };

  const create = async (name: string) => {
    if (!uid || !name) return;
    const { readPermissions, editPermissions } = getLinkedWorldEntryPermissions(
      entry,
      {
        gmOnly: field.gmOnly,
        isGuide: !!permission && isGuideEquivalent(permission),
        guided: guided,
      },
    );
    setCreating(true);
    try {
      const createdId = await createEntry(
        uid,
        entry.worldId,
        targetCategoryId,
        name,
        readPermissions,
        editPermissions,
      );
      setInputValue("");
      link([...shown, createdId]);
    } catch (cause) {
      onError(cause);
    } finally {
      setCreating(false);
    }
  };

  return (
    <Combobox
      label={field.label}
      description={field.helpText || undefined}
      size="sm"
      variant="quiet"
      multiple
      hideSelected
      disabled={creating}
      options={targets.map((target) => ({
        value: target.id,
        label: target.name,
      }))}
      value={shown}
      onValueChange={link}
      inputValue={inputValue}
      onInputValueChange={setInputValue}
      placeholder={emptyText}
      maxLength={WORLD_FIELD_VALUE_MAX_LENGTH}
      onCreate={canCreate ? (name) => void create(name) : undefined}
      createLabel={(name) =>
        t("worlds.entries.create-linked", 'Create "{{name}}"', { name })
      }
      renderChipLabel={(id, label) => (
        <Link
          color="inherit"
          underline="hover"
          render={<LinkComponent {...linkProps(id)} />}
        >
          {label}
        </Link>
      )}
    />
  );
}
