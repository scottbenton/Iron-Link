import { RefObject, useRef } from "react";
import { useTranslation } from "react-i18next";

import { Alert } from "ui/components/Alert";
import { Button } from "ui/components/Button";
import { Box, Flex } from "ui/primitives";

import { useSetAnnouncement } from "stores/appState.store";

import {
  UnknownRulesPackages,
  getUnknownRulesPackageIds,
} from "data/rulesPackageRegistry";

export interface UnknownRulesPackageRef {
  rulesetId: string;
  expansionId?: string;
}

export interface UnknownRulesPackagesRemoverProps {
  unknownPackages: UnknownRulesPackages;
  onRemove: (rulesPackage: UnknownRulesPackageRef) => void;
  /** Takes focus once the last package is removed. */
  fallbackFocusRef: RefObject<HTMLElement | null>;
}

/**
 * Lists the packages a game uses that this client can't load. Saving keeps
 * them, since they may exist elsewhere; removing one is how a package that
 * was deleted gets off the game.
 */
export function UnknownRulesPackagesRemover(
  props: UnknownRulesPackagesRemoverProps,
) {
  const { unknownPackages, onRemove, fallbackFocusRef } = props;
  const { t } = useTranslation();
  const announce = useSetAnnouncement();
  const buttonRefs = useRef<(HTMLElement | null)[]>([]);

  const rows: (UnknownRulesPackageRef & { id: string })[] = [
    ...unknownPackages.rulesetIds.map((rulesetId) => ({
      id: rulesetId,
      rulesetId,
    })),
    ...unknownPackages.expansions.map(({ rulesetId, expansionId }) => ({
      id: expansionId,
      rulesetId,
      expansionId,
    })),
  ];

  if (rows.length === 0) {
    return null;
  }

  const handleRemove = (index: number) => {
    const { id, ...rulesPackage } = rows[index];
    onRemove(rulesPackage);
    announce(
      t(
        "game.unknown-packages.removed",
        "Removed {{package}}. Save to apply.",
        { package: id },
      ),
    );

    // The row disappears, so focus moves to the row taking its place.
    const nextIndex = index < rows.length - 1 ? index + 1 : index - 1;
    const next = nextIndex >= 0 ? buttonRefs.current[nextIndex] : null;
    (next ?? fallbackFocusRef.current)?.focus();
  };

  return (
    <Alert tone="warning">
      <p>
        {t(
          "game.unknown-packages.dialog",
          "This game also uses rules packages this version of Iron Link doesn't have. Saving keeps them, so remove any that no longer exist.",
          {
            count: getUnknownRulesPackageIds(unknownPackages).length,
            defaultValue_one:
              "This game also uses a rules package this version of Iron Link doesn't have. Saving keeps it, so remove it if it no longer exists.",
          },
        )}
      </p>
      <Box
        as="ul"
        listStyle="none"
        margin="0"
        padding="0"
        marginBlockStart="2"
        display="grid"
        gap="1"
      >
        {rows.map((row, index) => (
          <Flex
            as="li"
            key={`${row.rulesetId}/${row.expansionId ?? ""}`}
            alignItems="center"
            justifyContent="space-between"
            gap="2"
            minWidth="0"
          >
            <Box as="span" minWidth="0" overflowWrap="anywhere">
              {row.id}
            </Box>
            <Button
              ref={(element) => {
                buttonRefs.current[index] = element;
              }}
              variant="ghost"
              size="sm"
              onClick={() => handleRemove(index)}
              aria-label={t(
                "game.unknown-packages.remove-label",
                "Remove {{package}}",
                { package: row.id },
              )}
            >
              {t("game.unknown-packages.remove", "Remove")}
            </Button>
          </Flex>
        ))}
      </Box>
    </Alert>
  );
}
