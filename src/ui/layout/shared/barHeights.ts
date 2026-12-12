/**
 * Custom properties on the root holding the phone bars' heights while they
 * are on screen (0px, or unset, otherwise). The page's scroll padding reads
 * them so a focused control never lands under a bar, and anything floating
 * over the page's foot (toasts) can sit above the bottom bar.
 */
export const TOP_BAR_HEIGHT_PROPERTY = "--top-bar-height";
export const BOTTOM_NAV_HEIGHT_PROPERTY = "--bottom-nav-height";
