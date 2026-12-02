import { useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { Button } from "ui/components/Button";
import { Collapse } from "ui/components/Collapsible";
import { Fieldset, FieldsetLegend } from "ui/components/Field";
import { IconButton } from "ui/components/IconButton";
import { Text } from "ui/components/Text";
import { Icon, XIcon } from "ui/icons";
import { HStack } from "ui/primitives";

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
 * The bound oracle as a group: its name, a Choose (or Change) button that
 * opens a searchable tree in place just below, and a button removing the
 * binding (and so the roll button). The name is text, not an input, since
 * nothing is typed here; the tree is a disclosure, never a second dialog.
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
  const valueId = useId();
  const chooseButton = useRef<HTMLButtonElement>(null);
  const frozen =
    catalog && value ? getFrozenWorldOracleBinding(value, catalog) : null;
  const unavailable = disabled || oracles.loading || !!oracles.error;
  const invalid = !oracles.loading && !!catalog && !!value && !selected;
  const fieldLabel = label ?? t("worlds.fields.oracle", "Oracle");
  const removeLabel = t("worlds.fields.remove-binding", "Remove oracle");
  const close = () => {
    setChoosing(false);
    chooseButton.current?.focus();
  };
  return (
    <Fieldset css={{ gap: "2" }}>
      <FieldsetLegend>{fieldLabel}</FieldsetLegend>
      <HStack gap="2">
        <HStack
          gap="1"
          flex="1"
          minWidth="0"
          minHeight="control.md"
          paddingInlineStart="3"
          paddingInlineEnd="1"
          borderRadius="md"
          borderWidth="1px"
          borderStyle="solid"
          borderColor={invalid ? "danger.fg" : "border.default"}
          bg="bg.muted"
        >
          <Text
            id={valueId}
            color={value ? (invalid ? "danger" : undefined) : "muted"}
            css={{ flex: "1", minWidth: 0, overflowWrap: "anywhere" }}
          >
            {selected?.label ??
              (value
                ? t("worlds.fields.unavailable-oracle", "Unavailable oracle")
                : t("worlds.fields.no-oracle", "No oracle (no roll button)"))}
          </Text>
          {value && !disabled && (
            <IconButton
              size="sm"
              label={removeLabel}
              onClick={() => onChange(null)}
            >
              <Icon icon={XIcon} />
            </IconButton>
          )}
        </HStack>
        <Button
          ref={chooseButton}
          variant="outline"
          disabled={unavailable}
          aria-expanded={choosing}
          aria-controls={chooserId}
          aria-describedby={valueId}
          onClick={() => setChoosing(!choosing)}
        >
          {value
            ? t("worlds.fields.change-oracle", "Change oracle")
            : t("worlds.fields.choose-oracle", "Choose oracle")}
        </Button>
      </HStack>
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
    </Fieldset>
  );
}
