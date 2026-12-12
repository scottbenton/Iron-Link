import { useCallback, useEffect, useRef, useState } from "react";

import { Text } from "ui/components/Text";
import { TextArea } from "ui/components/TextArea";
import { OracleRollButton } from "ui/game/OracleTextField";

import {
  type ResolvedWorldFieldDefinition,
  WORLD_FIELD_VALUE_MAX_LENGTH,
} from "lib/worldFieldRules";

import { WorldEntryFieldShell } from "./WorldEntryFieldShell";
import { useEmptyFieldText, useRollFieldLabel } from "./worldEntryFieldStrings";

const SAVE_DELAY_MS = 1000;

// Text that wraps like the value it holds and saves after a pause in typing,
// and when it loses focus. Enter saves at once rather than adding a line, and
// focus stays in the field.
// While it has focus, changes from other people wait until it is left, so
// they never replace what is being typed. Saved text is trimmed.
export function WorldEntryTextField({
  field,
  value,
  canEdit,
  onSave,
  roll,
}: {
  field: ResolvedWorldFieldDefinition;
  value: string;
  canEdit: boolean;
  onSave: (value: string) => void;
  // Rolls the field's oracle; offered only where it has one.
  roll?: () => string | undefined;
}) {
  const emptyText = useEmptyFieldText();
  const rollLabel = useRollFieldLabel(field.label);
  const [draft, setDraft] = useState(value);
  const [focused, setFocused] = useState(false);
  const [seenValue, setSeenValue] = useState(value);
  // The last text sent while no change to the stored value has arrived since.
  // Until one does, the stored value is older than what was saved.
  const [unconfirmed, setUnconfirmed] = useState<string>();
  const pending = useRef<{
    value: string;
    timeout: ReturnType<typeof setTimeout>;
  }>(undefined);
  const onSaveRef = useRef(onSave);
  useEffect(() => {
    onSaveRef.current = onSave;
  });

  if (value !== seenValue) {
    setSeenValue(value);
    setUnconfirmed(undefined);
    if (!focused) setDraft(value);
  }
  // Losing edit rights removes the input without a blur.
  if (!canEdit && focused) {
    setFocused(false);
    setDraft(value);
  }

  const flush = useCallback(() => {
    if (!pending.current) return;
    clearTimeout(pending.current.timeout);
    const saved = pending.current.value.trim();
    pending.current = undefined;
    setUnconfirmed(saved);
    onSaveRef.current(saved);
  }, []);
  // Leaving the entry saves what was typed rather than dropping it.
  useEffect(() => flush, [flush]);

  // Saves a whole new value at once, as Clear and a roll do.
  const replace = (next: string) => {
    if (pending.current) clearTimeout(pending.current.timeout);
    pending.current = undefined;
    setDraft(next);
    setUnconfirmed(next);
    onSaveRef.current(next);
  };

  if (!canEdit) {
    return (
      <WorldEntryFieldShell label={field.label}>
        <Text variant="bodySm" css={{ overflowWrap: "anywhere" }}>
          {value}
        </Text>
      </WorldEntryFieldShell>
    );
  }

  return (
    <TextArea
      label={field.label}
      description={field.helpText || undefined}
      size="sm"
      variant="quiet"
      minRows={1}
      value={draft}
      placeholder={emptyText}
      maxLength={WORLD_FIELD_VALUE_MAX_LENGTH}
      endAdornment={
        roll && (
          <OracleRollButton
            label={rollLabel}
            onRoll={() => {
              const rolled = roll();
              if (rolled) replace(rolled);
            }}
          />
        )
      }
      onFocus={() => setFocused(true)}
      onBlur={() => {
        const saving = pending.current?.value.trim();
        flush();
        setFocused(false);
        // Leaving shows what was saved: the text just sent, a save whose
        // change has not arrived yet, or otherwise the stored value, which
        // takes in changes made elsewhere while the field had focus.
        setDraft(saving ?? unconfirmed ?? value);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          flush();
        }
      }}
      onValueChange={(text) => {
        // Pasted line breaks become spaces: the value is one line.
        const next = text.replace(/\r?\n/g, " ");
        setDraft(next);
        if (pending.current) clearTimeout(pending.current.timeout);
        pending.current = {
          value: next,
          timeout: setTimeout(flush, SAVE_DELAY_MS),
        };
      }}
    />
  );
}
