import { useTranslation } from "react-i18next";

import { getReferenceSectionHref } from "pages/reference/data/referencePaths";

import {
  ironswornRulesetConfig,
  starforgedRulesetConfig,
  sunderedIslesConfig,
} from "data/package.config";

import { GameCardProps } from "./GameCard";

// Each game's rules open on its moves. A tab in the Reference is named by
// its package's id.
const rulesHref = (packageId: string) =>
  getReferenceSectionHref(packageId, "moves");

/**
 * The games the page names: the three Iron Link is built around, each with
 * its rules in the Reference and its publisher's page, and a card for the
 * rest.
 */
export function useHomeGames(): GameCardProps[] {
  const { t } = useTranslation();
  return [
    {
      name: t("home.games.ironsworn.name", "Ironsworn"),
      pitch: t(
        "home.games.ironsworn.pitch",
        "Explore untracked wilds, fight desperate battles, forge bonds with isolated communities, and reveal the secrets of this harsh land.",
      ),
      scheme: "hinterlands",
      rulesHref: rulesHref(ironswornRulesetConfig.id),
      productHref: "https://tomkinpress.com/pages/ironsworn",
    },
    {
      name: t("home.games.starforged.name", "Starforged"),
      pitch: t(
        "home.games.starforged.pitch",
        "Explore uncharted space, unravel the secrets of a mysterious galaxy, and build bonds with those you meet on your travels.",
      ),
      scheme: "mystic",
      rulesHref: rulesHref(starforgedRulesetConfig.id),
      productHref: "https://tomkinpress.com/pages/ironsworn-starforged",
    },
    {
      name: t("home.games.sundered-isles.name", "Sundered Isles"),
      pitch: t(
        "home.games.sundered-isles.pitch",
        "Command great ships and loyal crews, standing fast against dreadful forces that threaten to sweep across these vast seas.",
      ),
      scheme: "myriad",
      rulesHref: rulesHref(sunderedIslesConfig.id),
      productHref: "https://tomkinpress.com/pages/sundered-isles",
    },
    {
      name: t("home.games.more.name", "And More"),
      pitch: t(
        "home.games.more.pitch",
        "Expansions like Delve and Lodestar are in the app too, as well as third-party content built on these systems.",
      ),
    },
  ];
}
