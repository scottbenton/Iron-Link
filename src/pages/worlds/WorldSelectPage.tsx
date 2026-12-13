import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { Button } from "ui/components/Button";
import { Progress } from "ui/components/Progress";
import { PlusIcon } from "ui/icons";
import { EmptyState, PageContent, PageHeader } from "ui/layout";
import { Grid } from "ui/primitives";

import { pathConfig } from "pages/pathConfig";

import { useDocumentTitle } from "hooks/useDocumentTitle";
import {
  PageCategory,
  useSendPageViewEvent,
} from "hooks/useSendPageViewEvents";

import { useLoadUsersWorlds, useUsersWorlds } from "stores/users.worlds.store";

import { WorldCard } from "./WorldCard";

export default function WorldSelectPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("worlds.title", "Worlds"));
  useSendPageViewEvent(PageCategory.WorldSelect);

  useLoadUsersWorlds();
  const worlds = Object.entries(useUsersWorlds((store) => store.worlds));
  const loading = useUsersWorlds((store) => store.loading);
  const error = useUsersWorlds((store) => store.error);

  const createWorldButton = (
    <Button
      variant="gradient"
      startIcon={<PlusIcon />}
      nativeButton={false}
      render={<LinkComponent href={pathConfig.worldCreate} />}
    >
      {t("worlds.list.create", "Create World")}
    </Button>
  );

  return (
    <>
      {/* The page's one heading; the cards' world names are its h2s. */}
      <PageHeader
        title={t("worlds.list.header", "Your Worlds")}
        actions={createWorldButton}
      />
      <PageContent>
        {loading ? (
          <Progress label={t("worlds.list.loading", "Loading your worlds")} />
        ) : error ? (
          <EmptyState
            role="alert"
            title={t(
              "worlds.list.error-loading-worlds",
              "Failed to load your worlds. Please try again later.",
            )}
          />
        ) : worlds.length === 0 ? (
          <EmptyState
            icon={<PlusIcon />}
            title={t("worlds.list.no-worlds-found", "No worlds found")}
            action={createWorldButton}
          />
        ) : (
          // As many cards to a row as fit at 300px, each as tall as its row.
          <Grid
            as="ul"
            listStyle="none"
            margin="0"
            padding="0"
            gridTemplateColumns="repeat(auto-fill, minmax(min(300px, 100%), 1fr))"
            gap="3"
          >
            {worlds.map(([worldId, world]) => (
              <WorldCard key={worldId} worldId={worldId} world={world} />
            ))}
          </Grid>
        )}
      </PageContent>
    </>
  );
}
