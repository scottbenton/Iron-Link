import { FormEvent, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { Form, FormActions } from "ui/components/Form";
import { RadioCard, RadioCardGroup } from "ui/components/RadioCard";
import { TextField } from "ui/components/TextField";
import { SectionHeading } from "ui/layout";
import { Box } from "ui/primitives";

import { useWorldStore } from "stores/world.store";

import {
  type LinkedGamePlayset,
  getGameActivePackageIds,
} from "lib/effectivePlayset";
import { getWorldSettingPackageIds } from "lib/worldSettingPackageIds";
import {
  WorldCreationOption,
  blankWorldOptionId,
  getWorldSettingCreationOptions,
} from "lib/worldSettings";

export interface CreateWorldFormProps {
  creationGame?: LinkedGamePlayset;
  onCreated: (worldId: string) => void;
  onCancel?: () => void;
}

// Renders only its own content (no page chrome, no dialog shell) so it can be
// dropped into the standalone create page or into an in-game dialog.
export function CreateWorldForm(props: CreateWorldFormProps) {
  const { onCreated, onCancel, creationGame } = props;

  const { t } = useTranslation();
  const createWorld = useWorldStore((store) => store.createWorld);

  const options = useMemo<WorldCreationOption[]>(
    () => [
      ...getWorldSettingCreationOptions().filter(
        (option) =>
          !creationGame ||
          getWorldSettingPackageIds(option.settingKey).every((id) =>
            getGameActivePackageIds(creationGame).includes(id),
          ),
      ),
      {
        id: blankWorldOptionId,
        name: t("worlds.create.blank-world", "Blank World"),
        description: t(
          "worlds.create.blank-world-description",
          "Locations, NPCs, and Lore with neutral fields and no oracle bindings.",
        ),
        settingKey: null,
        prefillName: null,
      },
    ],
    [t, creationGame],
  );

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [name, setName] = useState("");
  // The name we last prefilled. While the field still matches it, the user has
  // not typed anything of their own, so switching cards may overwrite it.
  const [prefilledName, setPrefilledName] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSelectOption = (id: string) => {
    const option = options.find((candidate) => candidate.id === id);
    if (!option) return;
    setSelectedOptionId(option.id);
    const nextPrefill = option.prefillName ?? "";
    setName((currentName) =>
      currentName === prefilledName ? nextPrefill : currentName,
    );
    setPrefilledName(nextPrefill);
  };

  const selectedOption = options.find(
    (option) => option.id === selectedOptionId,
  );

  const handleSubmit = useCallback(
    (evt: FormEvent<HTMLFormElement>) => {
      evt.preventDefault();
      const trimmedName = name.trim();
      if (!selectedOption || !trimmedName || saving) {
        return;
      }
      setSaving(true);
      createWorld(trimmedName, selectedOption.settingKey ?? undefined)
        .then((worldId) => {
          onCreated(worldId);
        })
        .catch(() => {
          // RepositoryErrors already raise their own error snackbar as they
          // are constructed, so this only has to undo the busy state.
          setSaving(false);
        });
    },
    [name, selectedOption, saving, onCreated, createWorld],
  );

  const heading = t("worlds.create.choose-setting", "Choose a Setting");

  return (
    <Form onSubmit={handleSubmit} gap="5">
      <Box>
        <SectionHeading title={heading} />
        <RadioCardGroup
          label={heading}
          hideLabel
          value={selectedOptionId ?? undefined}
          onValueChange={handleSelectOption}
          disabled={saving}
          minCardWidth="220px"
          css={{ marginTop: "3" }}
        >
          {options.map((option) => (
            <RadioCard
              key={option.id}
              value={option.id}
              title={option.name}
              description={
                (option.packageName || option.description) && (
                  <>
                    {option.packageName && (
                      <Box as="span" display="block" fontSize="xs">
                        {option.packageName}
                      </Box>
                    )}
                    {option.description}
                  </>
                )
              }
            />
          ))}
        </RadioCardGroup>
      </Box>
      <TextField
        label={t("worlds.create.world-name", "World Name")}
        value={name}
        onValueChange={setName}
        onFocus={(evt) => {
          // Makes an untouched prefill trivial to replace, without stealing a
          // selection from a name the user typed themselves.
          if (evt.currentTarget.value === prefilledName) {
            evt.currentTarget.select();
          }
        }}
        disabled={saving}
      />
      <FormActions>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel} disabled={saving}>
            {t("common.cancel", "Cancel")}
          </Button>
        )}
        <Button
          type="submit"
          variant="gradient"
          disabled={!selectedOption || !name.trim()}
          loading={saving}
          loadingLabel={t("worlds.create.creating-world", "Creating World")}
        >
          {t("worlds.create.create-world", "Create World")}
        </Button>
      </FormActions>
    </Form>
  );
}
