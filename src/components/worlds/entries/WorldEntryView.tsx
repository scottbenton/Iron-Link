import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { Alert } from "ui/components/Alert";
import { Button } from "ui/components/Button";
import { Progress } from "ui/components/Progress";
import { PageTab, PageTabs } from "ui/components/Tabs";
import { Text } from "ui/components/Text";
import { EmptyState } from "ui/layout/EmptyState";
import { Flex, Grid, Stack } from "ui/primitives";

import { useElementWidth } from "hooks/useElementWidth";
import { useWorldFieldEntrySnapshots } from "hooks/useWorldFieldEntrySnapshots";

import { useWorldIsGuided } from "stores/world.store";
import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import { countWorldEntryChildren } from "lib/worldEntryParents";
import { getWorldEntrySubtitle } from "lib/worldEntrySubtitle";

import { IWorldCategory } from "services/worldCategories.service";

import { WorldEntryBonds } from "../bonds/WorldEntryBonds";
import { getEditorErrorMessage } from "../categories/categoryEditor.utils";
import { WorldEntryMap } from "../maps/WorldEntryMap";
import type { WorldNavigation, WorldView } from "../worldNavigation";
import { WorldEntryFields } from "./WorldEntryFields";
import { WorldEntryHeaderActions } from "./WorldEntryHeaderActions";
import { WorldEntryHeaderIcon } from "./WorldEntryHeaderIcon";
import { WorldEntryNameField } from "./WorldEntryNameField";
import { WorldEntryNotes } from "./WorldEntryNotes";
import { WorldEntryPlaces } from "./WorldEntryPlaces";

const READ_ONLY = {
  canEdit: false,
  canDelete: false,
  canChangePermissions: false,
};

// One entry's page: its portrait or icon, name and subtitle, and its
// actions, then its fields and Notes. In a category with nesting or maps,
// Details, Map and Places are tabs under the header; Places lists the entries
// inside this one and Map holds the entry's map. The manager listens to the
// world's entries, so moving here from the list needs no loading.
export interface WorldEntryViewProps {
  category: IWorldCategory;
  entryId: string;
  navigation: WorldNavigation;
  // Creates an entry inside this one. Offered on Places when given.
  onCreatePlace?: () => void;
  creatingPlace?: boolean;
}

export function WorldEntryView(props: WorldEntryViewProps) {
  const { category, entryId, navigation, onCreatePlace, creatingPlace } = props;
  const { t } = useTranslation();
  // An entry this window just created counts as loading until the listener
  // delivers it, so its page never flashes as unavailable.
  const loading = useWorldEntriesStore(
    (store) =>
      store.entryState.loading || !!store.entryState.arriving?.[entryId],
  );
  const loadError = useWorldEntriesStore((store) => !!store.entryState.error);
  const entry = useWorldEntriesStore((store) => {
    const found = store.entryState.entries[entryId];
    return found?.categoryId === category.id ? found : undefined;
  });
  const permissions = useWorldEntriesStore(
    (store) => store.entryState.permissions[entryId] ?? READ_ONLY,
  );
  const guided = useWorldIsGuided();
  const [error, setError] = useState<string>();
  const [headerRef, headerWidth] = useElementWidth();
  const onError = useCallback(
    (cause: unknown) => setError(getEditorErrorMessage(cause)),
    [],
  );
  const subtitleField = useWorldCategoriesStore((store) =>
    category.subtitleFieldDefinitionId
      ? store.fieldDefinitions[category.subtitleFieldDefinitionId]
      : undefined,
  );
  const entries = useWorldEntriesStore((store) => store.entryState.entries);
  const snapshots = useWorldFieldEntrySnapshots();
  const placeCount = useWorldEntriesStore(
    (store) => countWorldEntryChildren(store.entryState.entries)[entryId] ?? 0,
  );

  const linkProps = (view: WorldView) => {
    const { href, ...handlers } = navigation.getLinkProps(view);
    return { render: <LinkComponent href={href} />, ...handlers };
  };

  if (loadError)
    return (
      <Alert tone="danger">
        {t(
          "worlds.entries.load-error",
          "Could not load this entry. Please reopen it to try again.",
        )}
      </Alert>
    );
  if (loading)
    return <Progress label={t("worlds.entries.loading", "Loading entry…")} />;
  if (!entry)
    return (
      <EmptyState
        title={t("worlds.entries.missing", "Entry unavailable")}
        message={t(
          "worlds.entries.not-found",
          "This entry was deleted, or you do not have access to it.",
        )}
        action={
          <Button
            variant="outline"
            nativeButton={false}
            {...linkProps({ type: "category", categoryId: category.id })}
          >
            {t("worlds.entries.back", "Back to {{category}}", {
              category: category.name,
            })}
          </Button>
        }
      />
    );

  const hasPlaces = category.supportsHierarchy;
  const hasMap = category.supportsMap;
  const requested =
    navigation.view.type === "entry" ? navigation.view.section : undefined;
  const section =
    requested === "places" && hasPlaces
      ? "places"
      : requested === "map" && hasMap
        ? "map"
        : "details";
  const detailsView = {
    type: "entry" as const,
    categoryId: category.id,
    entryId: entry.id,
  };
  const subtitle = getWorldEntrySubtitle(
    subtitleField,
    entry.id,
    snapshots,
    entries,
  );
  return (
    <Stack as="article" gap="5" flex="1 1 auto">
      <Flex ref={headerRef} align="center" gap="4">
        <WorldEntryHeaderIcon
          entry={entry}
          canEdit={permissions.canEdit}
          onError={onError}
        />
        {/* The actions share the name's line, so they line up with its dice;
            the subtitle runs under both. */}
        <Grid
          flex="1 1 auto"
          minWidth="0"
          gridTemplateColumns="minmax(0, 1fr) auto"
          columnGap="4"
          alignItems="center"
        >
          <WorldEntryNameField
            key={entry.id}
            entry={entry}
            canEdit={permissions.canEdit}
          />
          <WorldEntryHeaderActions
            entry={entry}
            category={category}
            navigation={navigation}
            onError={onError}
            headerWidth={headerWidth}
          />
          {subtitle && (
            <Text
              variant="bodySm"
              color="muted"
              css={{ gridColumn: "1 / -1", overflowWrap: "anywhere" }}
            >
              {subtitle}
            </Text>
          )}
        </Grid>
      </Flex>
      {error && (
        <Alert role="alert" tone="danger" onClose={() => setError(undefined)}>
          {error}
        </Alert>
      )}
      {(hasPlaces || hasMap) && (
        <PageTabs
          aria-label={t("worlds.entries.views", "{{name}} views", {
            name: entry.name,
          })}
        >
          <PageTab current={section === "details"} {...linkProps(detailsView)}>
            {t("worlds.entries.details", "Details")}
          </PageTab>
          {hasMap && (
            <PageTab
              current={section === "map"}
              {...linkProps({ ...detailsView, section: "map" })}
            >
              {t("worlds.entries.map", "Map")}
            </PageTab>
          )}
          {hasPlaces && (
            <PageTab
              current={section === "places"}
              {...linkProps({ ...detailsView, section: "places" })}
            >
              {t("worlds.entries.places", "Places")}{" "}
              <Text as="span" color="muted">
                {placeCount}
              </Text>
            </PageTab>
          )}
        </PageTabs>
      )}
      {section === "map" ? (
        <WorldEntryMap
          key={entry.id}
          entry={entry}
          category={category}
          canEdit={permissions.canEdit}
          navigation={navigation}
        />
      ) : section === "places" ? (
        <WorldEntryPlaces
          entry={entry}
          category={category}
          navigation={navigation}
          onCreate={onCreatePlace}
          creating={creatingPlace}
        />
      ) : (
        // Notes take the main column and the fields sit in a 320px side
        // panel beside them once the page is 880px wide; below that the
        // fields come first.
        <Flex direction="column" flex="1 1 auto" containerType="inline-size">
          <Flex
            direction="column"
            flex="1 1 auto"
            gap="5"
            css={{
              "@container (min-width: 880px)": {
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) 320px",
                gridTemplateRows: "minmax(0, 1fr)",
                columnGap: "6",
              },
            }}
          >
            <Stack
              gap="5"
              minWidth="0"
              css={{
                "@container (min-width: 880px)": {
                  gridColumn: "2",
                  gridRow: "1",
                  alignSelf: "start",
                },
              }}
            >
              <WorldEntryFields
                entry={entry}
                category={category}
                canEdit={permissions.canEdit}
                guided={guided}
                navigation={navigation}
              />
              {category.supportsBonds && <WorldEntryBonds entry={entry} />}
            </Stack>
            <Stack
              gap="5"
              minWidth="0"
              flex="1 1 auto"
              css={{
                "@container (min-width: 880px)": {
                  gridColumn: "1",
                  gridRow: "1",
                },
              }}
            >
              <WorldEntryNotes
                key={entry.id}
                entry={entry}
                canEdit={permissions.canEdit}
                onError={onError}
              />
            </Stack>
          </Flex>
        </Flex>
      )}
    </Stack>
  );
}
