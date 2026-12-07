import { useTranslation } from "react-i18next";

import {
  sketchColumnStyles,
  sketchFrameStyles,
  sketchLabelStyles,
  sketchLineStyles,
  sketchRailStyles,
  sketchTabStyles,
  sketchTabsStyles,
} from "./gameLayoutSketchStyles";
import { GameLayoutChoice } from "./gameLayoutTypes";

interface SketchColumnProps {
  label: string;
  size: "narrow" | "wide";
  main?: boolean;
  /** Tabs across the top, the last one highlighted when `lastTab` is set. */
  tabs?: number;
  lastTabCurrent?: boolean;
}

function SketchColumn(props: SketchColumnProps) {
  const { label, size, main, tabs, lastTabCurrent } = props;
  return (
    <div
      className={sketchColumnStyles}
      data-size={size}
      data-main={main ? "" : undefined}
    >
      {tabs !== undefined && (
        <div className={sketchTabsStyles}>
          {Array.from({ length: tabs }, (_, index) => (
            <span
              key={index}
              className={sketchTabStyles}
              data-current={
                lastTabCurrent && index === tabs - 1 ? "" : undefined
              }
            />
          ))}
        </div>
      )}
      <span className={sketchLabelStyles}>{label}</span>
      <span className={sketchLineStyles} />
      <span className={sketchLineStyles} data-length="short" />
    </div>
  );
}

export interface GameLayoutSketchProps {
  layout: GameLayoutChoice;
}

/**
 * A rough picture of the game page in one layout: the nav rail, then its
 * columns, the main one outlined in the accent. Decorative; the card's text
 * describes the layout.
 */
export function GameLayoutSketch(props: GameLayoutSketchProps) {
  const { layout } = props;
  const { t } = useTranslation();
  const sheet = t("ui.game-layout-dialog.sketch-sheet", "Sheet");
  const notes = t("ui.game-layout-dialog.sketch-notes", "Notes");
  const reference = t("ui.game-layout-dialog.sketch-reference", "Reference");

  return (
    <div className={sketchFrameStyles} aria-hidden>
      <span className={sketchRailStyles} />
      {layout === "notesFirst" ? (
        <>
          <SketchColumn label={sheet} size="narrow" tabs={3} />
          <SketchColumn label={notes} size="wide" main />
          <SketchColumn label={reference} size="narrow" />
        </>
      ) : (
        <>
          <SketchColumn label={reference} size="narrow" />
          <SketchColumn label={sheet} size="wide" main tabs={5} />
        </>
      )}
    </div>
  );
}
