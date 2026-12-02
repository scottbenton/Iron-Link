import { LinkComponent } from "components/LinkComponent";

import { NoteCard } from "ui/game/NoteCard";
import { HStack } from "ui/primitives";

import { IWorldCategory } from "services/worldCategories.service";
import { IWorldEntry } from "services/worldEntries.service";

import { WorldEntryActions } from "../entries/WorldEntryActions";
import { WorldEntryIcon } from "../entries/WorldEntryIcon";
import type { WorldLinkProps } from "../worldNavigation";
import { WorldEntryGuidesOnlyIcon } from "./WorldEntryGuidesOnlyIcon";
import { useWorldEntryItemActions } from "./useWorldEntryItemActions";

export interface WorldCategoryEntryItemProps {
  entry: IWorldEntry;
  category: Pick<IWorldCategory, "name" | "supportsHierarchy">;
  subtitle?: string;
  guided: boolean;
  // Where the card goes: the entry, or its Places for an entry holding
  // others.
  linkProps: WorldLinkProps;
  onDeleted: () => void;
  onError: (cause: unknown) => void;
}

// An entry in its category folder, as a note card: its icon, its name with
// a lock when only Guides can see it in a guided world, its subtitle under
// the name, and a menu with its actions.
export function WorldCategoryEntryItem(props: WorldCategoryEntryItemProps) {
  const { entry, category, subtitle, guided, linkProps, onDeleted, onError } =
    props;
  const { canShare, canMove, canDelete, hasMenu, guidesOnly } =
    useWorldEntryItemActions(entry, category, guided);
  const { href, ...handlers } = linkProps;

  return (
    <NoteCard
      render={<li />}
      icon={<WorldEntryIcon entry={entry} size="small" />}
      title={
        guidesOnly ? (
          <HStack as="span" gap="1.5">
            {entry.name}
            <WorldEntryGuidesOnlyIcon />
          </HStack>
        ) : (
          entry.name
        )
      }
      subtitle={subtitle}
      link={{ ...handlers, render: <LinkComponent href={href} /> }}
      action={
        hasMenu && (
          <WorldEntryActions
            entry={entry}
            variant="card"
            categoryName={category.name}
            canShare={canShare}
            canMove={canMove}
            canDelete={canDelete}
            onDeleted={onDeleted}
            onError={onError}
          />
        )
      }
    />
  );
}
