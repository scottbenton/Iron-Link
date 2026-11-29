import { IconColors } from "types/Icon.type";

// A stored colour, or grey for an icon that has none.
export function getCategoryIconColor(color: IconColors | null | undefined) {
  return color ?? IconColors.Grey;
}
