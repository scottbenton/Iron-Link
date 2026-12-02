import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { Button } from "ui/components/Button";
import { EmptyState } from "ui/layout/EmptyState";
import { Grid } from "ui/primitives";

import { IWorldCategory } from "services/worldCategories.service";

import { WorldTruthsFolder } from "../truths/WorldTruthsFolder";
import { useWorldTruthsCard } from "../truths/useWorldTruthsCard";
import type { WorldNavigation } from "../worldNavigation";
import { WorldCategoryFolder } from "./WorldCategoryFolder";
import { useCategoryEntryCountLabel } from "./useCategoryEntryCountLabel";

export interface WorldCategoryBrowserProps {
  categories: IWorldCategory[];
  missingCategory: boolean;
  worldId: string;
  worldName: string;
  settingKey: string | null;
  navigation: WorldNavigation;
}

// A world's Truths card and its categories, as folder cards.
export function WorldCategoryBrowser(props: WorldCategoryBrowserProps) {
  const {
    categories,
    missingCategory,
    worldId,
    worldName,
    settingKey,
    navigation,
  } = props;
  const { t } = useTranslation();
  const truthsCard = useWorldTruthsCard(worldId, settingKey);
  const entryCountLabel = useCategoryEntryCountLabel();
  if (missingCategory) {
    const { href, ...handlers } = navigation.getLinkProps({ type: "world" });
    return (
      <EmptyState
        title={t("worlds.category.missing", "Category unavailable")}
        message={t(
          "worlds.categories.not-found",
          "This category is no longer available.",
        )}
        action={
          <Button
            variant="outline"
            nativeButton={false}
            render={<LinkComponent href={href} />}
            {...handlers}
          >
            {t("worlds.categories.back", "Back to world")}
          </Button>
        }
      />
    );
  }
  const cards = truthsCard ? [truthsCard, ...categories] : categories;
  return (
    <section
      aria-label={t("worlds.categories.browser", "{{name}} categories", {
        name: worldName,
      })}
    >
      {cards.length === 0 ? (
        <EmptyState
          message={t(
            "worlds.categories.empty-state",
            "This world has no categories yet.",
          )}
        />
      ) : (
        <Grid
          gap="2"
          gridTemplateColumns="repeat(auto-fill, minmax(min(100%, 200px), 1fr))"
        >
          {cards.map((card) =>
            "truths" in card ? (
              <WorldTruthsFolder
                key="truths"
                linkProps={navigation.getLinkProps({ type: "truths" })}
                subtitle={card.subtitle}
              />
            ) : (
              <WorldCategoryFolder
                key={card.id}
                category={card}
                linkProps={navigation.getLinkProps({
                  type: "category",
                  categoryId: card.id,
                })}
                subtitle={entryCountLabel(card.id)}
              />
            ),
          )}
        </Grid>
      )}
    </section>
  );
}
