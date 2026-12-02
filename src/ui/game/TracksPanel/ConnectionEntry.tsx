import { DotsThreeIcon } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";

import { css } from "styled-system/css";

import { Checkbox } from "../../components/Checkbox";
import { IconButton } from "../../components/IconButton";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "../../components/Menu";
import { ProgressRank, ProgressTrack, getRankLabels } from "../ProgressTrack";
import { RollButton } from "../RollButton";
import {
  TracksPanelStrings,
  getDefaultTracksPanelStrings,
} from "./tracksPanelStrings";
import type { ConnectionItem, TrackMove } from "./tracksPanelTypes";

const ranks: ProgressRank[] = [
  "troublesome",
  "dangerous",
  "formidable",
  "extreme",
  "epic",
];

const bondedNoteStyles = css({
  fontSize: "sm",
  color: "fg.muted",
});

const actionsEndStyles = css({ marginInlineStart: "auto" });

export interface ConnectionEntryProps {
  connection: ConnectionItem;
  /** A viewer's view: no marking, menu, roll or Bonded box. */
  readOnly?: boolean;
  /** The progress moves it rolls (Forge a Bond). */
  moves?: TrackMove[];
  onTicksChange?: (id: string, ticks: number) => void;
  onBondedChange?: (id: string, bonded: boolean) => void;
  onRankChange?: (id: string, rank: ProgressRank) => void;
  onAction?: (id: string, key: string) => void;
  onRoll?: (id: string, moveId: string) => void;
  rankLabels?: Partial<Record<ProgressRank, string>>;
  strings?: Partial<TracksPanelStrings>;
}

/**
 * One Starforged connection: its track, with its roll and Bonded box in view
 * and its sharing, removal and rank in its menu. ConnectionsSection lists
 * them on the character sheet; an NPC's page shows its own alone.
 */
export function ConnectionEntry(props: ConnectionEntryProps) {
  const {
    connection,
    readOnly = false,
    moves = [],
    onTicksChange,
    onBondedChange,
    onRankChange,
    onAction,
    onRoll,
    rankLabels: rankLabelsProp,
    strings: stringsProp,
  } = props;
  const { t } = useTranslation();
  const strings = { ...getDefaultTracksPanelStrings(t), ...stringsProp };
  const rankLabels = { ...getRankLabels(t), ...rankLabelsProp };
  const editable = !readOnly && connection.editable !== false;
  const menuActions = connection.menuActions ?? [];
  const label = connection.label;

  const roll =
    editable &&
    onRoll &&
    (moves.length === 1 ? (
      <RollButton
        size="sm"
        aria-label={strings.rollMoveLabel(moves[0].name, label)}
        onClick={() => onRoll(connection.id, moves[0].id)}
      >
        {moves[0].name}
      </RollButton>
    ) : moves.length > 1 ? (
      <Menu>
        <MenuTrigger
          render={
            <RollButton
              size="sm"
              aria-label={strings.rollConnectionLabel(label)}
            >
              {strings.rollConnection}
            </RollButton>
          }
        />
        <MenuContent>
          {moves.map((move) => (
            <MenuItem
              key={move.id}
              onClick={() => onRoll(connection.id, move.id)}
            >
              {move.name}
            </MenuItem>
          ))}
        </MenuContent>
      </Menu>
    ) : null);

  const menu = editable && (menuActions.length > 0 || onRankChange) && (
    <Menu>
      <MenuTrigger
        render={
          <IconButton label={strings.connectionOptionsLabel(label)} size="sm">
            <DotsThreeIcon weight="bold" />
          </IconButton>
        }
      />
      <MenuContent align="end">
        {menuActions.map((action) => (
          <MenuItem
            key={action.key}
            description={action.description}
            disabled={action.disabled}
            tone={action.tone}
            onClick={() => onAction?.(connection.id, action.key)}
          >
            {action.label}
          </MenuItem>
        ))}
        {menuActions.length > 0 && onRankChange && <MenuSeparator />}
        {onRankChange && (
          <MenuRadioGroup
            label={strings.rank}
            value={connection.rank}
            onValueChange={(rank) =>
              onRankChange(connection.id, rank as ProgressRank)
            }
          >
            {ranks.map((rank) => (
              <MenuRadioItem key={rank} value={rank} closeOnClick>
                {rankLabels[rank]}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        )}
      </MenuContent>
    </Menu>
  );

  const bonded =
    editable && onBondedChange ? (
      <Checkbox
        label={strings.bonded}
        size="sm"
        checked={connection.bonded}
        onCheckedChange={(checked) => onBondedChange(connection.id, checked)}
        className={actionsEndStyles}
      />
    ) : (
      connection.bonded && (
        <span className={bondedNoteStyles}>{strings.bonded}</span>
      )
    );

  return (
    <ProgressTrack
      label={label}
      typeLabel={strings.connectionType}
      rank={connection.rank}
      ticks={connection.ticks}
      description={connection.description}
      titleHref={connection.href}
      titleLinkRender={connection.linkRender}
      onChange={
        editable && onTicksChange
          ? (ticks) => onTicksChange(connection.id, ticks)
          : undefined
      }
      headerAction={menu || undefined}
      rankLabels={rankLabelsProp}
      actions={
        (roll || bonded) && (
          <>
            {roll}
            {bonded}
          </>
        )
      }
    />
  );
}
