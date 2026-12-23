import { ReactNode } from "react";

import { SchemeName, schemeScopeStyle, schemes } from "ui/theme";

import { css, cx } from "styled-system/css";

import { SCENE_VIEW_BOX } from "./scenePaint";

const frameStyles = css({
  display: "block",
  width: "100%",
  aspectRatio: "2 / 1",
});

export interface GameSceneFrameProps {
  /** The scene's shapes, drawn to the shared scene frame. */
  children: ReactNode;
  /** The colour scheme the scene is tinted with. The page's, by default. */
  scheme?: SchemeName;
  className?: string;
}

/** The frame a game scene is drawn in: two wide by one tall, cropped to fit. */
export function GameSceneFrame(props: GameSceneFrameProps) {
  const { children, scheme, className } = props;
  return (
    <svg
      className={cx(frameStyles, className)}
      viewBox={SCENE_VIEW_BOX}
      style={scheme && schemeScopeStyle(schemes[scheme])}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}
