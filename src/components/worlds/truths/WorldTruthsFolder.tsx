import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { NoteCard } from "ui/game/NoteCard";
import { BookOpenTextIcon } from "ui/icons";

import type { WorldLinkProps } from "../worldNavigation";

export interface WorldTruthsFolderProps {
  linkProps: WorldLinkProps;
  subtitle?: string;
}

// The Truths card beside the category folders, drawn like them.
export function WorldTruthsFolder(props: WorldTruthsFolderProps) {
  const { linkProps, subtitle } = props;
  const { t } = useTranslation();
  const { href, ...handlers } = linkProps;
  return (
    <NoteCard
      icon={<BookOpenTextIcon />}
      title={t("worlds.truths.title", "Truths")}
      subtitle={subtitle}
      link={{ ...handlers, render: <LinkComponent href={href} /> }}
    />
  );
}
