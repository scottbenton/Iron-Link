import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";
import { WorldEntryHoverCard } from "components/worlds/entries/WorldEntryHoverCard";

import { Chip } from "ui/components/Chip";
import { Popover, PopoverContent, PopoverTrigger } from "ui/components/Popover";
import {
  PreviewCard,
  PreviewCardContent,
  PreviewCardTrigger,
} from "ui/components/PreviewCard";
import { AtIcon } from "ui/icons";

import { useWorldEntriesStore } from "stores/worldEntries.store";

import { useWorldEntryMentionLinks } from "./worldEntryMentionLinks";

// Hover or keyboard focus shows the entry's card after this pause, the way a
// link preview does. A tap opens the entry instead.
const HOVER_CARD_DELAY = 500;

// A mention of a world entry, named from the entries this client can read so
// renames show at once. An entry that is gone or hidden from this reader is
// "Unavailable entry" and never shows its name.
export function WorldEntryMention({ entryId }: { entryId: string }) {
  const { t } = useTranslation();
  const entry = useWorldEntriesStore(
    (store) => store.entryState.entries[entryId],
  );
  const loading = useWorldEntriesStore((store) => store.entryState.loading);
  const getLinkProps = useWorldEntryMentionLinks();

  if (!entry) {
    return loading ? (
      <Chip size="sm" icon={<AtIcon />} quietIcon>
        {t("worlds.mentions.loading", "Loading entry")}
      </Chip>
    ) : (
      <Chip size="sm" variant="soft" tone="danger" icon={<AtIcon />}>
        {t("worlds.mentions.unavailable", "Unavailable entry")}
      </Chip>
    );
  }

  if (!getLinkProps) {
    // Not a link here (the game log): a button that shows the card on a
    // press, and on hover as the link does.
    return (
      <Popover>
        <Chip
          size="sm"
          variant="soft"
          icon={<AtIcon />}
          quietIcon
          render={
            <PopoverTrigger
              openOnHover
              delay={HOVER_CARD_DELAY}
              render={<button type="button" />}
            />
          }
        >
          {entry.name}
        </Chip>
        <PopoverContent side="bottom" align="start" aria-label={entry.name}>
          <WorldEntryHoverCard entry={entry} />
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <PreviewCard>
      <Chip
        size="sm"
        variant="soft"
        icon={<AtIcon />}
        quietIcon
        render={
          <PreviewCardTrigger
            delay={HOVER_CARD_DELAY}
            render={
              <LinkComponent
                {...getLinkProps({
                  type: "entry",
                  categoryId: entry.categoryId,
                  entryId: entry.id,
                })}
              />
            }
          />
        }
      >
        {entry.name}
      </Chip>
      <PreviewCardContent side="bottom" align="start">
        <WorldEntryHoverCard entry={entry} />
      </PreviewCardContent>
    </PreviewCard>
  );
}
