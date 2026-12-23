import { useTranslation } from "react-i18next";

// The placeholder of an empty field.
export function useEmptyFieldText() {
  const { t } = useTranslation();
  return t("worlds.entries.empty-field", "Empty");
}

// The name of a field's roll button and its tooltip.
export function useRollFieldLabel(field: string) {
  const { t } = useTranslation();
  return t("worlds.entries.roll-field", "Roll {{field}}", { field });
}
