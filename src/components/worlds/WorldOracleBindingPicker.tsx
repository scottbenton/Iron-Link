import { useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { Button } from "ui/components/Button";
import { Collapse } from "ui/components/Collapsible";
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

import { WorldOracleChooser } from "./WorldOracleChooser";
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
 * tree in place below it, never a second dialog over the field editor; the
 * clear button removes the binding (and so the roll button).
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
  const chooserId = useId();
  const chooseButton = useRef<HTMLElement>(null);
  const frozen =
    catalog && value ? getFrozenWorldOracleBinding(value, catalog) : null;
  const unavailable = disabled || oracles.loading || !!oracles.error;
  const fieldLabel = label ?? t("worlds.fields.oracle", "Oracle");
  const chooseLabel = t("worlds.fields.choose-oracle", "Choose oracle");
  const removeLabel = t("worlds.fields.remove-binding", "Remove oracle");
  const close = () => {
    setChoosing(false);
    chooseButton.current?.focus();
  };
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
        onClick={() => !unavailable && setChoosing(!choosing)}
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
              ref={chooseButton}
              size="sm"
              label={chooseLabel}
              disabled={unavailable}
              aria-expanded={choosing}
              aria-controls={chooserId}
              onClick={(event) => {
                event.stopPropagation();
                setChoosing(!choosing);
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
      <Collapse open={choosing && !!catalog} id={chooserId}>
        {catalog && (
          <WorldOracleChooser
            catalog={catalog}
            allPackages={oracles.allPackages}
            onAllPackagesChange={oracles.setAllPackages}
            exact={!!value?.exact}
            selectedId={value?.oracleId}
            disabled={unavailable}
            onSelect={(choice) => {
              onChange(pinWorldOracleChoice(choice, value?.exact));
              close();
            }}
            onClose={close}
          />
        )}
      </Collapse>
    </Stack>
  );
}
