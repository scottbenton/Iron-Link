import { UserMinusIcon } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";

import { css } from "styled-system/css";

import { IconButton } from "../../components/IconButton";
import { Link } from "../../components/Link";
import { EmptyState } from "../../layout/EmptyState";
import { TracksPanelSection } from "./TracksPanelSection";
import {
  TracksPanelStrings,
  getDefaultTracksPanelStrings,
} from "./tracksPanelStrings";
import type { BondItem } from "./tracksPanelTypes";

const listStyles = css({
  display: "grid",
  margin: 0,
  padding: 0,
  listStyle: "none",
});

const rowStyles = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
  minHeight: "control.md",
  paddingInlineStart: "1",
  borderBottom: "1px solid token(colors.border.subtle)",
  fontSize: "md",
  _touch: { minHeight: "touch" },
  _last: { borderBottomWidth: 0 },
});

export interface BondsSectionProps {
  bonds: BondItem[];
  readOnly?: boolean;
  onClear?: (id: string) => void;
  /** h3 under a column's h2. */
  headingAs?: "h2" | "h3" | "h4";
  strings?: Partial<TracksPanelStrings>;
}

/**
 * Ironsworn bonds with world entries: each links to its entry, where bonds
 * are formed, and can be cleared here. TracksPanel shows it under the
 * tracks; a screen that keeps its bonds apart renders it alone.
 */
export function BondsSection(props: BondsSectionProps) {
  const {
    bonds,
    readOnly = false,
    onClear,
    headingAs = "h3",
    strings: stringsProp,
  } = props;
  const { t } = useTranslation();
  const strings = { ...getDefaultTracksPanelStrings(t), ...stringsProp };
  return (
    <TracksPanelSection
      title={strings.bonds}
      headingAs={headingAs}
      count={bonds.length}
    >
      {bonds.length === 0 ? (
        <EmptyState
          size="sm"
          title={strings.noBonds}
          message={readOnly ? undefined : strings.noBondsMessage}
        />
      ) : (
        <ul className={listStyles}>
          {bonds.map((bond) => (
            <li key={bond.id} className={rowStyles}>
              {bond.href || bond.linkRender ? (
                <Link
                  href={bond.href}
                  render={bond.linkRender}
                  color="default"
                  underline="hover"
                >
                  {bond.label}
                </Link>
              ) : (
                <span>{bond.label}</span>
              )}
              {!readOnly && onClear && (
                <IconButton
                  label={strings.clearBondLabel(bond.label)}
                  size="sm"
                  onClick={() => onClear(bond.id)}
                >
                  <UserMinusIcon />
                </IconButton>
              )}
            </li>
          ))}
        </ul>
      )}
    </TracksPanelSection>
  );
}
