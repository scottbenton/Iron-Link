import {
  type ResolvedWorldFieldDefinition,
  getWorldFieldKind,
} from "lib/worldFieldRules";

// Whether a field takes a whole row of the grid rather than one column. Only
// a Text field set to Full width does.
export function isWorldEntryFieldFullRow(
  field: Pick<ResolvedWorldFieldDefinition, "type" | "configuration">,
): boolean {
  return getWorldFieldKind(field) === "text" && !!field.configuration.fullWidth;
}
