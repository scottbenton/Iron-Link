import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";

import {
  BookOpenIcon,
  GlobeHemisphereWestIcon,
  PencilSimpleIcon,
  UsersIcon,
} from "ui/icons";
import { NavItem } from "ui/layout";

import { pathConfig } from "pages/pathConfig";

/**
 * The rail's and the phone menu's destinations, with the one the reader is
 * on marked current. Both show only to someone signed in.
 *
 * They are deliberately not filtered by advanced feature toggles. A route
 * hidden from the nav is indistinguishable from one that does not exist, so
 * a gated page renders its own coming soon state instead.
 */
export function useAppNavItems(): NavItem[] {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  const items = [
    {
      id: "games",
      label: t("datasworn.games", "Games"),
      href: pathConfig.gameSelect,
      icon: <UsersIcon />,
      currentIcon: <UsersIcon weight="fill" />,
    },
    {
      id: "worlds",
      label: t("datasworn.worlds", "Worlds"),
      href: pathConfig.worldSelect,
      icon: <GlobeHemisphereWestIcon />,
      currentIcon: <GlobeHemisphereWestIcon weight="fill" />,
    },
    {
      id: "homebrew",
      label: t("datasworn.homebrew", "Homebrew"),
      href: pathConfig.homebrewSelect,
      icon: <PencilSimpleIcon />,
      currentIcon: <PencilSimpleIcon weight="fill" />,
    },
    {
      id: "reference",
      label: t("reference.nav-title", "Reference"),
      href: pathConfig.reference,
      icon: <BookOpenIcon />,
      currentIcon: <BookOpenIcon weight="fill" />,
    },
  ];

  return items.map((item) => ({
    ...item,
    current: pathname.startsWith(item.href),
  }));
}
