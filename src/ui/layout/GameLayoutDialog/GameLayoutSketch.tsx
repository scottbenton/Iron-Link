import { GameLayoutSketchPanel } from "./GameLayoutSketchPanel";
import {
  sketchAvatarStyles,
  sketchCardsStyles,
  sketchFilterStyles,
  sketchFrameStyles,
  sketchHeaderStyles,
  sketchLineStyles,
  sketchNameStyles,
  sketchRowsStyles,
  sketchSheetStyles,
  sketchStatRowStyles,
  sketchStatsStyles,
} from "./gameLayoutSketchStyles";
import { GameLayoutChoice } from "./gameLayoutTypes";

function blocks(count: number) {
  return Array.from({ length: count }, (_, index) => <span key={index} />);
}

export interface GameLayoutSketchProps {
  layout: GameLayoutChoice;
}

/**
 * A text-free picture of the game page in one layout, the panel it is built
 * around raised as a page. Decorative; the card's text describes the layout.
 */
export function GameLayoutSketch(props: GameLayoutSketchProps) {
  const { layout } = props;
  // Both layouts keep the reference panel: tabs, a filter field and rows.
  const reference = (
    <GameLayoutSketchPanel tabs={3}>
      <span className={sketchFilterStyles} />
      <div className={sketchRowsStyles}>{blocks(8)}</div>
    </GameLayoutSketchPanel>
  );

  return (
    <div className={sketchFrameStyles} aria-hidden>
      {layout === "notesFirst" ? (
        <>
          <GameLayoutSketchPanel tabs={3}>
            <div className={sketchStatsStyles}>{blocks(6)}</div>
            <div className={sketchRowsStyles}>{blocks(2)}</div>
          </GameLayoutSketchPanel>
          <GameLayoutSketchPanel tabs={3} main addButton>
            <span className={sketchLineStyles} data-heading="" />
            <span className={sketchLineStyles} />
            <span className={sketchLineStyles} />
            <span className={sketchLineStyles} data-length="short" />
          </GameLayoutSketchPanel>
          {reference}
        </>
      ) : (
        <>
          {reference}
          <div className={sketchSheetStyles}>
            <div className={sketchHeaderStyles}>
              <span className={sketchAvatarStyles} />
              <div className={sketchNameStyles}>{blocks(2)}</div>
            </div>
            <div className={sketchStatRowStyles}>{blocks(9)}</div>
            <GameLayoutSketchPanel tabs={4} main fill>
              <div className={sketchCardsStyles}>{blocks(6)}</div>
            </GameLayoutSketchPanel>
          </div>
        </>
      )}
    </div>
  );
}
