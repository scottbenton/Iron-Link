import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
} from "@mui/material";
import deepEqual from "fast-deep-equal";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { useSnackbar } from "providers/SnackbarProvider";

import { DialogTitleWithCloseButton } from "components/DialogTitleWithCloseButton";
import { RulesPackageSelector } from "components/datasworn/RulesPackageSelector";
import { WorldOracleChangeWarning } from "components/worlds/WorldOracleChangeWarning";

import { useGameStore, useGameUnknownRulesPackages } from "stores/game.store";

import {
  ExpansionConfig,
  PlaysetConfig,
  RulesetConfig,
} from "repositories/game.repository";

import { useGameIdOptional } from "../../gamePageLayout/hooks/useGameId";

export interface GameRulesetChooserDialogProps {
  open: boolean;
  onClose: () => void;
}

export function GameRulesetChooserDialog(props: GameRulesetChooserDialogProps) {
  const { open, onClose } = props;
  const { t } = useTranslation();

  const gameId = useGameIdOptional();
  const { error } = useSnackbar();

  const initialRulesets = useGameStore((store) => store.game?.rulesets);
  const initialExpansions = useGameStore((store) => store.game?.expansions);
  const initialPlayset = useGameStore((store) => store.game?.playset);
  const linkedToWorld = useGameStore((store) => !!store.game?.worldId);
  const unknownPackages = useGameUnknownRulesPackages();
  const unknownPackageIds = [
    ...unknownPackages.rulesetIds,
    ...unknownPackages.expansionIds,
  ];

  const [rulesets, setRulesets] = useState<RulesetConfig>(
    initialRulesets ?? {},
  );
  const [expansions, setExpansions] = useState<ExpansionConfig>(
    initialExpansions ?? {},
  );
  const [playset, setPlayset] = useState<PlaysetConfig>(initialPlayset ?? {});

  useEffect(() => {
    setRulesets(initialRulesets ?? {});
  }, [initialRulesets]);
  useEffect(() => {
    setExpansions(initialExpansions ?? {});
  }, [initialExpansions]);
  useEffect(() => {
    setPlayset(initialPlayset ?? {});
  }, [initialPlayset]);

  const updateRulesPackages = useGameStore(
    (store) => store.updateGameRulesPackages,
  );

  const changed =
    !deepEqual(rulesets, initialRulesets ?? {}) ||
    !deepEqual(expansions, initialExpansions ?? {}) ||
    !deepEqual(playset, initialPlayset ?? {});

  const handleSave = useCallback(() => {
    if (gameId) {
      if (Object.values(rulesets).some((isActive) => isActive)) {
        updateRulesPackages(gameId, rulesets, expansions, playset)
          .then(() => {
            onClose();
          })
          .catch(() => {});
      } else {
        error(
          t("game.overview-sidebar.no-ruleset-selected", "No ruleset selected"),
        );
      }
    }
  }, [
    rulesets,
    expansions,
    playset,
    onClose,
    error,
    t,
    gameId,
    updateRulesPackages,
  ]);

  return (
    <Dialog open={open && !!gameId} onClose={onClose}>
      <DialogTitleWithCloseButton onClose={onClose}>
        {t("game.overview-sidebar.change-ruleset", "Change Game Ruleset")}
      </DialogTitleWithCloseButton>
      <DialogContent>
        {unknownPackageIds.length > 0 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {t(
              "game.unknown-packages.dialog",
              "This game also uses rules packages this version of Iron Link doesn't have: {{packages}}. Saving keeps them.",
              {
                packages: unknownPackageIds.join(", "),
                count: unknownPackageIds.length,
                defaultValue_one:
                  "This game also uses a rules package this version of Iron Link doesn't have: {{packages}}. Saving keeps it.",
              },
            )}
          </Alert>
        )}
        <RulesPackageSelector
          activeRulesetConfig={rulesets}
          activeExpansionConfig={expansions}
          onRulesetChange={(rulesetKey, isActive) =>
            setRulesets((prev) => ({ ...prev, [rulesetKey]: isActive }))
          }
          onExpansionChange={(rulesetKey, expansionKey, isActive) =>
            setExpansions((prev) => ({
              ...prev,
              [rulesetKey]: {
                ...prev[rulesetKey],
                [expansionKey]: isActive,
              },
            }))
          }
          activePlaysetConfig={playset}
          onPlaysetChange={setPlayset}
        />
        {/* World fields follow the rules in play, so this can change which
            oracles they roll. */}
        {linkedToWorld && changed && (
          <Box sx={{ mt: 2 }}>
            <WorldOracleChangeWarning />
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onClose}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button color="primary" onClick={handleSave}>
          {t("common.save", "Save")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
