import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { BreadcrumbItem, Breadcrumbs } from "ui/components/Breadcrumbs";

import type { IWorldCategory } from "services/worldCategories.service";
import type { IWorldEntry } from "services/worldEntries.service";
import type { IWorld } from "services/worlds.service";

import type { WorldBreadcrumb } from "./worldBreadcrumb";
import {
  type WorldNavigation,
  getWorldEntryReturnSection,
  rememberWorldEntrySection,
} from "./worldNavigation";

export function WorldBreadcrumbs({
  world,
  category,
  navigation,
  root,
  categoryLoading,
  entry,
  entryLoading,
  ancestors = [],
}: {
  world: IWorld;
  category?: IWorldCategory;
  navigation: WorldNavigation;
  root: WorldBreadcrumb;
  categoryLoading?: boolean;
  entry?: IWorldEntry;
  entryLoading?: boolean;
  // The entry's visible ancestors, outermost first; each opens the section
  // it was last shown in (its Map, if the reader came from there), else its
  // Places.
  ancestors?: IWorldEntry[];
}) {
  const { t } = useTranslation();
  const view = navigation.view;
  const shownEntryId = view.type === "entry" ? view.entryId : undefined;
  const shownSection = view.type === "entry" ? view.section : undefined;
  useEffect(() => {
    if (shownEntryId) rememberWorldEntrySection(shownEntryId, shownSection);
  }, [shownEntryId, shownSection]);
  const items: WorldBreadcrumb[] = [
    root,
    {
      key: "world",
      label: world.name,
      linkProps:
        view.type === "world"
          ? undefined
          : navigation.getLinkProps({ type: "world" }),
    },
  ];
  if (
    view.type === "category" ||
    view.type === "category-settings" ||
    view.type === "entry"
  ) {
    items.push({
      key: "category",
      label:
        category?.name ??
        (categoryLoading
          ? t("worlds.category.loading", "Loading category…")
          : t("worlds.category.missing", "Category unavailable")),
      linkProps:
        view.type === "category-settings" || view.type === "entry"
          ? navigation.getLinkProps({
              type: "category",
              categoryId: view.categoryId,
            })
          : undefined,
    });
  }
  if (view.type === "entry") {
    ancestors.forEach((ancestor) =>
      items.push({
        key: `ancestor-${ancestor.id}`,
        label: ancestor.name,
        linkProps: navigation.getLinkProps({
          type: "entry",
          categoryId: view.categoryId,
          entryId: ancestor.id,
          section: getWorldEntryReturnSection(ancestor.id),
        }),
      }),
    );
    items.push({
      key: "entry",
      label:
        entry?.name ??
        (entryLoading
          ? t("worlds.entries.loading", "Loading entry…")
          : t("worlds.entries.missing", "Entry unavailable")),
    });
  }
  if (view.type === "truths") {
    items.push({ key: "truths", label: t("worlds.truths.title", "Truths") });
  }
  if (view.type === "settings" || view.type === "category-settings") {
    items.push({
      key: "settings",
      label: t("worlds.settings.open", "Settings"),
    });
  }
  return (
    <Breadcrumbs aria-label={t("nav.breadcrumbs", "Breadcrumbs")}>
      {items.map((item) => {
        const { href, ...linkHandlers } = item.linkProps ?? {};
        return (
          <BreadcrumbItem
            key={item.key}
            id={item.id}
            current={!item.linkProps}
            render={
              item.linkProps ? <LinkComponent href={href ?? ""} /> : undefined
            }
            {...linkHandlers}
          >
            {item.label}
          </BreadcrumbItem>
        );
      })}
    </Breadcrumbs>
  );
}
