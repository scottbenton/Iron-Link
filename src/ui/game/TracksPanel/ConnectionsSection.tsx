import { PlusIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "../../components/Button";
import { Checkbox } from "../../components/Checkbox";
import { EmptyState } from "../../layout/EmptyState";
import {
  ProgressRank,
  TrackGrid,
  trackGridFullRowStyles,
} from "../ProgressTrack";
import { ConnectionEntry } from "./ConnectionEntry";
import { TracksPanelSection } from "./TracksPanelSection";
import {
  TracksPanelStrings,
  getDefaultTracksPanelStrings,
} from "./tracksPanelStrings";
import type { ConnectionItem, TrackMove } from "./tracksPanelTypes";

export interface ConnectionsSectionProps {
  connections: ConnectionItem[];
  readOnly?: boolean;
  moves?: TrackMove[];
  showBonded?: boolean;
  defaultShowBonded?: boolean;
  onShowBondedChange?: (show: boolean) => void;
  onAdd?: () => void;
  onTicksChange?: (id: string, ticks: number) => void;
  onBondedChange?: (id: string, bonded: boolean) => void;
  /** The ranks a connection's menu offers, with `onRankChange`. */
  ranks?: ProgressRank[];
  onRankChange?: (id: string, rank: string) => void;
  onAction?: (id: string, key: string) => void;
  onRoll?: (id: string, moveId: string) => void;
  /** h3 under a column's h2. */
  headingAs?: "h2" | "h3" | "h4";
  strings?: Partial<TracksPanelStrings>;
}

/**
 * Starforged connections under the tracks: Show Bonded and Add, then each
 * connection's track with its roll (Forge a Bond) and Bonded box in view
 * and its sharing, removal and rank in its menu. TracksPanel shows it under
 * the tracks; a screen that keeps its connections apart renders it alone.
 * Its band decides once whether it starts open, so render it once the
 * connections have loaded.
 */
export function ConnectionsSection(props: ConnectionsSectionProps) {
  const {
    connections,
    readOnly = false,
    moves = [],
    showBonded: showBondedProp,
    defaultShowBonded = false,
    onShowBondedChange,
    onAdd,
    onTicksChange,
    onBondedChange,
    ranks,
    onRankChange,
    onAction,
    onRoll,
    headingAs = "h3",
    strings: stringsProp,
  } = props;
  const { t } = useTranslation();
  const strings = { ...getDefaultTracksPanelStrings(t), ...stringsProp };
  const [ownShowBonded, setOwnShowBonded] = useState(defaultShowBonded);
  const showBonded = showBondedProp ?? ownShowBonded;
  const setShowBonded = (show: boolean) => {
    setOwnShowBonded(show);
    onShowBondedChange?.(show);
  };
  // Show Bonded in the empty state goes once pressed; its checkbox, which
  // now reads checked, takes focus.
  const showBondedRef = useRef<HTMLElement>(null);
  const [refocus, setRefocus] = useState(0);
  useEffect(() => {
    if (refocus) showBondedRef.current?.focus();
  }, [refocus]);
  const shown = connections.filter(
    (connection) => showBonded || !connection.bonded,
  );

  return (
    <TracksPanelSection
      title={strings.connections}
      headingAs={headingAs}
      count={shown.length}
      controls={
        <>
          <Checkbox
            ref={showBondedRef}
            label={strings.showBonded}
            size="sm"
            checked={showBonded}
            onCheckedChange={setShowBonded}
          />
          {!readOnly && onAdd && (
            <Button
              size="sm"
              variant="outline"
              startIcon={<PlusIcon />}
              aria-label={strings.addConnection}
              onClick={onAdd}
            >
              {strings.addConnectionShort}
            </Button>
          )}
        </>
      }
    >
      <TrackGrid>
        {shown.length === 0 ? (
          <EmptyState
            size="sm"
            className={trackGridFullRowStyles}
            title={
              connections.length === 0
                ? strings.noConnections
                : strings.allBonded
            }
            message={
              connections.length === 0
                ? readOnly || !onAdd
                  ? undefined
                  : strings.noConnectionsMessage
                : strings.allBondedMessage(connections.length)
            }
            action={
              connections.length > 0 && (
                <Button
                  size="sm"
                  onClick={() => {
                    setShowBonded(true);
                    setRefocus((count) => count + 1);
                  }}
                >
                  {strings.showBonded}
                </Button>
              )
            }
          />
        ) : (
          shown.map((connection) => (
            <ConnectionEntry
              key={connection.id}
              connection={connection}
              readOnly={readOnly}
              moves={moves}
              onTicksChange={onTicksChange}
              onBondedChange={onBondedChange}
              ranks={ranks}
              onRankChange={onRankChange}
              onAction={onAction}
              onRoll={onRoll}
              strings={stringsProp}
            />
          ))
        )}
      </TrackGrid>
    </TracksPanelSection>
  );
}
