import { ReactNode, useRef } from "react";
import { useTranslation } from "react-i18next";

import { useIsOverflowing } from "ui/hooks/useIsOverflowing";

import { compactTableStyles, tableScrollStyles } from "./rulesTextStyles";

/**
 * A table in rules text. Too wide for its column it scrolls sideways, and
 * its box is then a named stop for keyboards, so arrow keys can scroll it.
 */
export function RulesTable(props: { children?: ReactNode }) {
  const { children } = props;
  const { t } = useTranslation();
  const boxRef = useRef<HTMLDivElement>(null);
  const scrolls = useIsOverflowing(boxRef);
  return (
    <div
      ref={boxRef}
      className={tableScrollStyles}
      tabIndex={scrolls ? 0 : undefined}
      role={scrolls ? "region" : undefined}
      aria-label={
        scrolls
          ? t("ui.rules-text.scrolling-table", "Scrolling table")
          : undefined
      }
    >
      <table className={compactTableStyles}>{children}</table>
    </div>
  );
}
