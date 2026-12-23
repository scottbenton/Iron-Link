import { LinkComponent } from "components/LinkComponent";

import { NoteCard } from "ui/game/NoteCard";
import { FolderIcon } from "ui/icons";

import { IWorldCategory } from "services/worldCategories.service";

import type { WorldLinkProps } from "../worldNavigation";
import { WorldCategoryIcon } from "./WorldCategoryIcon";

export interface WorldCategoryFolderProps {
  category: IWorldCategory;
  linkProps: WorldLinkProps;
  subtitle?: string;
}

// A category as a Notes folder card, so categories read as folders.
export function WorldCategoryFolder(props: WorldCategoryFolderProps) {
  const { category, linkProps, subtitle } = props;
  const { href, ...handlers } = linkProps;
  return (
    <NoteCard
      icon={
        category.icon?.key ? (
          <WorldCategoryIcon icon={category.icon} size="small" />
        ) : (
          <FolderIcon />
        )
      }
      title={category.name}
      subtitle={subtitle}
      link={{ ...handlers, render: <LinkComponent href={href} /> }}
    />
  );
}
