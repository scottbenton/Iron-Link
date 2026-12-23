import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { PlusIcon } from "ui/icons";
import { ActionToolbar, ActionToolbarButton } from "ui/layout/ActionToolbar";
import { EmptyState } from "ui/layout/EmptyState";
import { HStack, Stack } from "ui/primitives";

import { useWorldIsGuided } from "stores/world.store";
import { useWorldEntryLayout } from "stores/worldEntryLayout.store";

import { getWorldEntryTree } from "lib/worldEntryParents";

import { IWorldCategory } from "services/worldCategories.service";
import { IWorldEntry } from "services/worldEntries.service";

import { WorldEntryCards } from "../categories/WorldEntryCards";
import { WorldEntryLayoutToggle } from "../categories/WorldEntryLayoutToggle";
import { WorldEntryList } from "../categories/WorldEntryList";
import { getEditorErrorMessage } from "../categories/categoryEditor.utils";
import { useWorldEntryRows } from "../categories/useWorldEntryRows";
import type { WorldNavigation } from "../worldNavigation";

// An entry's Places: the entries directly inside it, by name, in its
// category's layout: cards, with those holding places of their own as folder
// cards, or the list, a tree from here down. A strip above them switches the
// layout and, given `onCreate`, creates a place inside this entry.
export function WorldEntryPlaces({
  entry,
  category,
  navigation,
  onCreate,
  creating = false,
}: {
  entry: IWorldEntry;
  category: IWorldCategory;
  navigation: WorldNavigation;
  onCreate?: () => void;
  creating?: boolean;
}) {
  const { t } = useTranslation();
  const guided = useWorldIsGuided();
  const [actionError, setActionError] = useState<string>();
  const layout = useWorldEntryLayout(category);
  const { entries, rowOf, subtitleOf } = useWorldEntryRows(category);
  const tree = getWorldEntryTree(entries, category.id);
  const inside = tree.children[entry.id] ?? [];
  const rows =
    layout === "list"
      ? inside.map((child) => ({
          entry: child,
          folder: false,
          subtitle: subtitleOf(child),
        }))
      : inside.map(rowOf);

  return (
    <Stack
      as="section"
      gap="2"
      aria-label={t("worlds.entries.places-in", "Places in {{name}}", {
        name: entry.name,
      })}
    >
      <ActionToolbar
        label={t("worlds.entries.places-actions", "Places actions")}
      >
        <HStack marginInlineStart="auto" gap="0.5">
          <WorldEntryLayoutToggle category={category} />
          {onCreate && (
            <ActionToolbarButton
              icon={<PlusIcon />}
              disabled={creating}
              onClick={onCreate}
            >
              {t("worlds.entries.new-child", "Create a place here")}
            </ActionToolbarButton>
          )}
        </HStack>
      </ActionToolbar>
      {actionError && (
        <Alert
          role="alert"
          tone="danger"
          onClose={() => setActionError(undefined)}
        >
          {actionError}
        </Alert>
      )}
      {rows.length === 0 ? (
        <EmptyState
          message={t(
            "worlds.entries.no-places",
            "Nothing is inside {{name}} yet.",
            { name: entry.name },
          )}
          size="sm"
        />
      ) : layout === "list" ? (
        <WorldEntryList
          rows={rows}
          tree={tree.children}
          subtitleOf={subtitleOf}
          category={category}
          guided={guided}
          navigation={navigation}
          onDeleted={() => setActionError(undefined)}
          onError={(cause) => setActionError(getEditorErrorMessage(cause))}
        />
      ) : (
        <WorldEntryCards
          rows={rows}
          category={category}
          guided={guided}
          navigation={navigation}
          onDeleted={() => setActionError(undefined)}
          onError={(cause) => setActionError(getEditorErrorMessage(cause))}
        />
      )}
    </Stack>
  );
}
