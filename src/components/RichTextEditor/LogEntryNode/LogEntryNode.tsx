import { NodeViewProps, NodeViewWrapper } from "@tiptap/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { parseRepositoryErrorAndGetText } from "providers/SnackbarProvider";

import { Alert } from "ui/components/Alert";
import { Skeleton } from "ui/components/Skeleton";
import { Box } from "ui/primitives";

import { useGameLogStore } from "stores/gameLog.store";

import { RepositoryError } from "repositories/errors/RepositoryErrors";

import { IGameLog, LogType } from "services/gameLog.service";

import { LogEntryRoll } from "./LogEntryRoll";
import { useLiveLog } from "./useLiveLog";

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

  const [loadedState, setLoadedState] = useState<LogState>({ loading: true });
  const liveLog = useLiveLog(logEntryId);
  const logState: LogState = liveLog
    ? { loading: false, log: liveLog }
    : loadedState;

  useEffect(() => {
    if (logEntryId) {
      loadLog(logEntryId)
        .then((log) => {
          setLoadedState({ loading: false, log });
        })
        .catch((err) => {
          let errorMessage = t("gameLog.logFailedToLoad", "Failed to load log");
          if (err instanceof RepositoryError) {
            errorMessage = parseRepositoryErrorAndGetText(err);
          }
          setLoadedState({ loading: false, error: errorMessage });
        });
    } else {
      setLoadedState({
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
