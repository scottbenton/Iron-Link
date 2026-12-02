import { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Checkbox } from "ui/components/Checkbox";
import { HStack } from "ui/primitives";

export interface AssetsSectionHeaderProps {
  showAllAbilities: boolean;
  setShowAllAbilities: (showAllAbilities: boolean) => void;
  /** Add Assets, for a reader who may add any. */
  addButton?: ReactNode;
}

export function AssetSectionHeader(props: AssetsSectionHeaderProps) {
  const { showAllAbilities, setShowAllAbilities, addButton } = props;
  const { t } = useTranslation();

  return (
    <HStack justifyContent="space-between" flexWrap="wrap" gap="2">
      <Checkbox
        size="sm"
        label={t(
          "character.character-sidebar.expand-assets",
          "Show all abilities",
        )}
        checked={showAllAbilities}
        onCheckedChange={setShowAllAbilities}
      />
      {addButton}
    </HStack>
  );
}
