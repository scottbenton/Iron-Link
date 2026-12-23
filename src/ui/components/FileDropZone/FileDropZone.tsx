import { ReactNode, useState } from "react";

import { CssProp, withCssProp } from "ui/styles/cssProp";

import { cva, cx } from "styled-system/css";

const zoneStyles = cva({
  base: {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: "2px",
    borderStyle: "dashed",
    borderColor: "border.default",
    borderRadius: "md",
    padding: "4",
    transitionProperty: "border-color, background-color",
    transitionDuration: "fast",
  },
  variants: {
    dragging: {
      true: { borderColor: "accent.solid", background: "overlay.hover" },
      false: {},
    },
  },
});

export interface FileDropZoneProps extends CssProp {
  /** Receives the first file dropped. */
  onFile: (file: File) => void;
  /** What the zone says, usually an EmptyState with a button that opens a file chooser. */
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}

/**
 * A dashed area that takes a dropped file, lit while a file is dragged over
 * it. Dropping is a shortcut: always offer a button that opens the file
 * chooser too, since touch devices cannot drop.
 */
export function FileDropZone(props: FileDropZoneProps) {
  const { onFile, children, disabled = false, className } = withCssProp(props);
  const [dragging, setDragging] = useState(false);
  return (
    <div
      className={cx(zoneStyles({ dragging }), className)}
      onDragOver={(event) => {
        if (disabled) return;
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        const file = event.dataTransfer.files[0];
        if (!file || disabled) return;
        onFile(file);
      }}
    >
      {children}
    </div>
  );
}
