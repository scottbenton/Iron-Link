import type { TFunction } from "i18next";

import { IconColors } from "types/Icon.type";

import type { IconPickerSectionId } from "../categories/iconPickerOrder";

export function getColorLabel(t: TFunction, color: IconColors): string {
  switch (color) {
    case IconColors.White:
      return t("worlds.categories.color-default", "Default");
    case IconColors.Pink:
      return t("worlds.categories.color-pink", "Pink");
    case IconColors.Red:
      return t("worlds.categories.color-red", "Red");
    case IconColors.Orange:
      return t("worlds.categories.color-orange", "Orange");
    case IconColors.Yellow:
      return t("worlds.categories.color-yellow", "Yellow");
    case IconColors.Green:
      return t("worlds.categories.color-green", "Green");
    case IconColors.Blue:
      return t("worlds.categories.color-blue", "Blue");
    case IconColors.Purple:
      return t("worlds.categories.color-purple", "Purple");
    case IconColors.Grey:
      return t("worlds.categories.color-grey", "Grey");
    case IconColors.Brown:
      return t("worlds.categories.color-brown", "Brown");
  }
}

export function getSectionLabel(t: TFunction, id: IconPickerSectionId): string {
  switch (id) {
    case "current":
      return t("worlds.categories.icons-current", "Current icon");
    case "places":
      return t("worlds.categories.icons-places", "Places");
    case "people":
      return t("worlds.categories.icons-people", "People");
    case "factions":
      return t("worlds.categories.icons-factions", "Factions");
    case "lore":
      return t("worlds.categories.icons-lore", "Lore");
    case "sea":
      return t("worlds.categories.icons-sea", "Sea");
    case "space":
      return t("worlds.categories.icons-space", "Space");
    case "world":
      return t("worlds.categories.icons-world", "In this world");
    case "all":
      return t("worlds.categories.icons-all", "All icons");
  }
}
