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
import { IconButton } from "ui/components/IconButton";
import { TextField } from "ui/components/TextField";
import { Icon, MagnifyingGlassIcon, XIcon } from "ui/icons";
import { HStack, Stack } from "ui/primitives";

import { useWorldOracles } from "hooks/useWorldOracles";

import {
  getFrozenWorldOracleBinding,
  pinWorldOracleChoice,
} from "lib/worldOracleCatalog";

import type { OracleBinding } from "services/worldFieldDefinitions.service";

import { WorldOracleTreePicker } from "./WorldOracleTreePicker";
import { WorldSettingCheckbox } from "./WorldSettingCheckbox";

export interface WorldOracleBindingPickerProps {
  worldId: string;
  value: OracleBinding | null;
  onChange: (value: OracleBinding | null) => void;
  label?: string;
  disabled?: boolean;
}

/**
 * A read-only field naming the bound oracle. Choosing opens a searchable
 * dialog; the clear button removes the binding (and so the roll button).
 */
export function WorldOracleBindingPicker(props: WorldOracleBindingPickerProps) {
  const { worldId, value, onChange, label, disabled = false } = props;
  const { t } = useTranslation();
  const oracles = useWorldOracles(worldId);
  const { catalog } = oracles;
  const selected = catalog?.choices.find(
    (choice) => choice.id === value?.oracleId,
  );
  const [choosing, setChoosing] = useState(false);
  const frozen =
    catalog && value ? getFrozenWorldOracleBinding(value, catalog) : null;
  const unavailable = disabled || oracles.loading || !!oracles.error;
  const fieldLabel = label ?? t("worlds.fields.oracle", "Oracle");
  const chooseLabel = t("worlds.fields.choose-oracle", "Choose oracle");
  const removeLabel = t("worlds.fields.remove-binding", "Remove oracle");
  const close = () => setChoosing(false);
  return (
    <Stack gap="2">
      <TextField
        readOnly
        label={fieldLabel}
        value={
          selected?.label ??
          (value
            ? t("worlds.fields.unavailable-oracle", "Unavailable oracle")
            : "")
        }
        placeholder={t("worlds.fields.no-oracle", "No oracle (no roll button)")}
        disabled={disabled}
        invalid={!oracles.loading && !!catalog && !!value && !selected}
        onClick={() => !unavailable && setChoosing(true)}
        css={{ "& input": { cursor: unavailable ? undefined : "pointer" } }}
        endAdornment={
          <HStack gap="0">
            {value && !disabled && (
              <IconButton
                size="sm"
                label={removeLabel}
                onClick={(event) => {
                  event.stopPropagation();
                  onChange(null);
                }}
              >
                <Icon icon={XIcon} />
              </IconButton>
            )}
            <IconButton
              size="sm"
              label={chooseLabel}
              disabled={unavailable}
              onClick={(event) => {
                event.stopPropagation();
                setChoosing(true);
              }}
            >
              <Icon icon={MagnifyingGlassIcon} />
            </IconButton>
          </HStack>
        }
      />
      {value && (
        <WorldSettingCheckbox
          label={t(
            "worlds.fields.exact",
            "Use this exact oracle (ignore replacements)",
          )}
          checked={!!value.exact}
          disabled={disabled || oracles.loading || !catalog}
          onChange={(exact) => {
            if (!catalog) return;
            // A deliberate binding-option edit may change the pin; unrelated edits never do.
            onChange({
              ...value,
              exact,
              resolvedOracleId: exact
                ? value.oracleId
                : (catalog.replacementMap[value.oracleId] ?? value.oracleId),
            });
          }}
        />
      )}
      {oracles.error && (
        <Alert
          tone="danger"
          action={
            <Button size="sm" onClick={oracles.retry}>
              {t("common.retry", "Retry")}
            </Button>
          }
        >
          {oracles.error}
        </Alert>
      )}
      {!oracles.loading &&
        catalog &&
        value &&
        (!selected || frozen?.missing) && (
          <Alert tone="danger">
            {t(
              "worlds.fields.missing-binding",
              "This stored oracle is unavailable. Choose another oracle to repair the binding.",
            )}
          </Alert>
        )}
      {!oracles.loading && frozen?.divergence && (
        <Alert tone="warning">
          {t(
            "worlds.fields.pending-binding",
            "The linked games' rules replace this oracle, so this field rolls the replacement. Check Use this exact oracle to keep rolling this one.",
          )}
        </Alert>
      )}
      {choosing && catalog && (
        <Dialog open onClose={close} size="sm">
          <DialogHeader title={chooseLabel} />
          <DialogBody>
            <Stack gap="3">
              <WorldOracleTreePicker
                catalog={catalog}
                allPackages={oracles.allPackages}
                exact={!!value?.exact}
                selectedId={value?.oracleId}
                disabled={unavailable}
                onSelect={(choice) => {
                  onChange(pinWorldOracleChoice(choice, value?.exact));
                  close();
                }}
              />
              <WorldSettingCheckbox
                label={t(
                  "worlds.fields.all-packages",
                  "Include all packages, not just this world's rules",
                )}
                checked={oracles.allPackages}
                onChange={(checked) => oracles.setAllPackages(checked)}
              />
              {!!catalog.missingPackageIds.length && (
                <Alert tone="warning">
                  {t(
                    "worlds.fields.missing-packages",
                    "Unavailable packages: {{packages}}",
                    { packages: catalog.missingPackageIds.join(", ") },
                  )}
                </Alert>
              )}
              {Object.entries(catalog.collisions).map(([id, candidates]) => (
                <Alert key={id} tone="warning">
                  {t(
                    "worlds.fields.replacement-collision",
                    "Multiple oracles replace {{id}}. The deterministic choice is {{choice}}.",
                    {
                      id:
                        catalog.choices.find((choice) => choice.id === id)
                          ?.label ?? id,
                      choice:
                        catalog.choices.find(
                          (choice) => choice.id === candidates[0],
                        )?.label ?? candidates[0],
                    },
                  )}
                </Alert>
              ))}
            </Stack>
          </DialogBody>
          <DialogActions>
            <Button variant="ghost" onClick={close}>
              {t("common.cancel", "Cancel")}
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Stack>
  );
}
