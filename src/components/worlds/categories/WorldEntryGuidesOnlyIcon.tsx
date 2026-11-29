import { useTranslation } from "react-i18next";

import { Tooltip } from "ui/components/Tooltip";
import { Icon, LockIcon } from "ui/icons";
import { Box } from "ui/primitives";

// The lock on an entry only Guides can see, in a guided world. Raised above
// a card's link overlay (`data-card-raised`) so hovering it shows the
// tooltip; it still sits inside the link, so a click opens the entry.
export function WorldEntryGuidesOnlyIcon() {
  const { t } = useTranslation();
  const label = t(
    "worlds.entries.guides-only-entry",
    "Only Guides can see this entry",
  );
  return (
    <Tooltip title={label}>
      <Box as="span" display="inline-flex" flex="none" data-card-raised="">
        <Icon icon={LockIcon} label={label} color="subtle" size="sm" />
      </Box>
    </Tooltip>
  );
}
