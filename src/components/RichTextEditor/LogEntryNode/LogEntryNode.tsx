import { NodeViewProps, NodeViewWrapper } from "@tiptap/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { parseRepositoryErrorAndGetText } from "providers/SnackbarProvider";

import { Alert } from "ui/components/Alert";
import { Skeleton } from "ui/components/Skeleton";
import { Text } from "ui/components/Text";
import { RollCard, RollCardAction } from "ui/game/RollCard";
import { BookOpenIcon } from "ui/icons";
import { Box } from "ui/primitives";

import { getRollSummaryNames } from "hooks/useRollSummary";

import { useAppState } from "stores/appState.store";
import { useGameStore } from "stores/game.store";
import { useGameCharactersStore } from "stores/gameCharacters.store";
import { useGameLogStore } from "stores/gameLog.store";
import { useUserNameWithStatus } from "stores/users.store";

import { toRollData } from "lib/rollSummary.lib";

import { RepositoryError } from "repositories/errors/RepositoryErrors";

import { IGameLog, IGameLogRoll, LogType } from "services/gameLog.service";

type LogState =
  | { loading: true; error?: undefined; log?: undefined }
  | { loading: false; error?: undefined; log: IGameLog }
  | { loading: false; error: string; log?: undefined };

/** A roll from the game log, embedded in a note as its card. */
export function LogEntryNode(props: NodeViewProps) {
  const { node, selected } = props;

  const { t } = useTranslation();

  const logEntryIdUntyped = node.attrs.logId;
  const logEntryId =
    typeof logEntryIdUntyped === "string" ? logEntryIdUntyped : undefined;

  const loadLog = useGameLogStore((store) => store.getGameLog);

  const [logState, setLogState] = useState<LogState>({ loading: true });

  useEffect(() => {
    if (logEntryId) {
      loadLog(logEntryId)
        .then((log) => {
          setLogState({ loading: false, log });
        })
        .catch((err) => {
          let errorMessage = t("gameLog.logFailedToLoad", "Failed to load log");
          if (err instanceof RepositoryError) {
            errorMessage = parseRepositoryErrorAndGetText(err);
          }
          setLogState({ loading: false, error: errorMessage });
        });
    } else {
      setLogState({
        loading: false,
        error: t("gameLog.logIdNotSet", "Log ID not set"),
      });
    }
  }, [logEntryId, loadLog, t]);

  return (
    <NodeViewWrapper>
      <Box
        paddingBlock="2"
        borderBottomWidth="1px"
        borderBottomStyle="solid"
        borderBottomColor={selected ? "border.default" : "transparent"}
      >
        {logState.loading ? (
          <Skeleton variant="rect" height={48} />
        ) : logState.error ? (
          <Alert tone="danger">{logState.error}</Alert>
        ) : logState.log?.logType === LogType.ROLL ? (
          <LogEntryRoll roll={logState.log} />
        ) : null}
      </Box>
    </NodeViewWrapper>
  );
}

function getDataswornId(roll: IGameLogRoll) {
  if ("moveId" in roll) return { kind: "move" as const, id: roll.moveId };
  if ("oracleId" in roll) return { kind: "oracle" as const, id: roll.oracleId };
  return undefined;
}

function LogEntryRoll(props: { roll: IGameLogRoll }) {
  const { roll } = props;
  const { t } = useTranslation();
  const openDataswornDialog = useAppState((state) => state.openDataswornDialog);

  // Who rolled it, once the game has more than one character or player.
  const hasMoreThanOneUser = useGameStore(
    (store) => Object.keys(store.gamePlayers ?? {}).length > 1,
  );
  const hasMoreThanOneCharacter = useGameCharactersStore(
    (store) => Object.keys(store.characters).length > 1,
  );
  const userName = useUserNameWithStatus(roll.uid ?? "").name;
  const characterName = useGameCharactersStore((store) =>
    roll.characterId ? store.characters[roll.characterId]?.name : undefined,
  );
  const author =
    hasMoreThanOneCharacter && characterName
      ? characterName
      : hasMoreThanOneUser && userName
        ? userName
        : undefined;

  const source = getDataswornId(roll);
  const actions: RollCardAction[] = [];
  if (source?.id) {
    const id = source.id;
    actions.push({
      id: "view",
      label:
        source.kind === "move"
          ? t("gameLog.view-move", "View Move")
          : t("gameLog.view-oracle", "View Oracle"),
      icon: <BookOpenIcon />,
      onClick: () => openDataswornDialog(id),
    });
  }

  return (
    <Box display="grid" gap="1">
      {author && (
        <Text variant="label" color="muted">
          {author}
        </Text>
      )}
      <RollCard
        roll={toRollData(roll, getRollSummaryNames(roll))}
        actions={actions}
        summaryPrefix={author}
        width="fill"
      />
    </Box>
  );
}
