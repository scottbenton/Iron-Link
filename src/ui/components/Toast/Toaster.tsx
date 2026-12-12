import { Broom } from "@phosphor-icons/react";
import { CSSProperties, useCallback, useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Toaster as SonnerToaster, useSonner } from "sonner";

import { css } from "styled-system/css";

import { useFocusWithin } from "../../hooks/useFocusWithin";
import { useAnnounce } from "../Announcer";
import { Button } from "../Button";
import { toast } from "./toast";
import {
  ToastAnnouncement,
  subscribeToToastAnnouncements,
} from "./toastAnnouncements";
import { toastViewportAttribute } from "./toastViewport";
import { useCollapseAfterRemoval } from "./useCollapseAfterRemoval";
import { useHoldToastTimers } from "./useHoldToastTimers";

const BASE_OFFSET = "calc(20px + env(safe-area-inset-bottom, 0px))";
// On phones the stack also clears the MobileNav bar, so a toast never covers
// the section the person is on. The bar publishes its height, safe area
// included, as `--bottom-nav-height`; without the bar the safe area alone is
// cleared.
const MOBILE_BASE_OFFSET =
  "calc(20px + max(var(--bottom-nav-height, 0px), env(safe-area-inset-bottom, 0px)))";
const FOOTER_SPACE = 48;
const TOAST_WIDTH = 400;
const SIDE_OFFSET = 24;

const toasterStyles = css({
  // Above dialogs and drawers, below popovers and tooltips (see the token).
  // Sonner's own value is huge.
  zIndex: "toast!",
  // The stack rises to make room for Clear All when a second toast arrives.
  // Without this it jumped there while the new toast slid in, the hitch on
  // the second toast; it now moves with Sonner's own 400ms toast motion.
  transition: "bottom 400ms ease",
  _reducedMotion: { transition: "none" },
});

/**
 * Classes on each toast's `li`. The look is the card's (ToastCard, RollCard),
 * so a roll card can be a toast too; the `li` only holds it. Sonner puts a
 * custom toast inside `[data-content] > [data-title]`, so those two are
 * `display: contents` and the rules below reach the card itself.
 *
 * Collapsed, the newest toast is in front and each older one sits a clear
 * step (12px) above it, a little narrower, cut to the front toast's height
 * with its content hidden and its card a shade darker, so its top edge reads
 * as a card behind, border and corners included. Sonner positions and fans
 * out the stack, but its own peek is a chain of custom properties that left
 * the older toasts hidden behind the front one, so the collapsed transform is
 * set here outright (top origin, so each step shows exactly 12px). Hover, or
 * keyboard focus, fans the stack out with the gap between, and Sonner
 * animates between the two. A toast on its way out keeps Sonner's exit.
 */
const toastItemStyles = css({
  width: "100%",
  borderRadius: "lg",
  _focusVisible: { boxShadow: "0 0 0 2px token(colors.focusRing)!" },
  "& > [data-content], & > [data-content] > [data-title]": {
    display: "contents",
  },
  "&[data-expanded=false][data-front=false][data-removed=false]": {
    transform:
      "translateY(calc(var(--toasts-before) * -12px)) scale(calc(1 - var(--toasts-before) * 0.05))!",
    transformOrigin: "top center",
    // Never zero, even before Sonner has measured the front toast.
    minHeight: "52px",
  },
  "&[data-expanded=false][data-front=false] > [data-content] > [data-title] > *":
    {
      height: "100%",
      minHeight: 0,
      overflow: "hidden",
      background: "bg.muted",
    },
  "&[data-expanded=false][data-front=false][data-index='2'] > [data-content] > [data-title] > *":
    {
      background: "bg.emphasized",
    },
  "& > [data-content] > [data-title] > *, & > [data-content] > [data-title] > * > *":
    {
      transition:
        "opacity token(durations.normal) linear, background-color token(durations.normal) linear",
      _reducedMotion: { transition: "none" },
    },
  "&[data-expanded=false][data-front=false] > [data-content] > [data-title] > * > *":
    { opacity: 0 },
  // Sonner fades a new toast in over its whole 400ms slide, so for most of
  // the slide it is see-through over the toast it is covering (plain in dark
  // mode). It turns solid in the first 150ms here and keeps the slide; the
  // exit keeps Sonner's own timing.
  "&[data-removed=false]": {
    transition:
      "transform 400ms, opacity 150ms, height 400ms, box-shadow 200ms",
  },
  // Toasts past the visible cap fade out; hide them from Tab too.
  "&[data-visible=false]": {
    visibility: "hidden",
    transition:
      "transform 0.4s, opacity 0.4s, height 0.4s, visibility 0s linear 0.4s!",
    _reducedMotion: { transition: "none!" },
  },
});

/**
 * Under the stack: Clear All as a pill button of its own (the whole pill is
 * the button), with the hidden count beside it as a quiet label pill. The
 * footer itself draws nothing, so the button's label centres in its pill.
 */
const footerStyles = css({
  position: "fixed",
  zIndex: "toast",
  // Centred under the stack: in the bottom right corner, or across the
  // bottom on a phone, where Sonner spreads the stack full width (its own
  // 600px breakpoint).
  // SIDE_OFFSET plus half of TOAST_WIDTH. Panda needs the value written out.
  right: "224px",
  bottom: BASE_OFFSET,
  translate: "50% 0",
  "@media (max-width: 600px)": {
    right: "auto",
    left: "50%",
    translate: "-50% 0",
    bottom: MOBILE_BASE_OFFSET,
  },
  display: "flex",
  alignItems: "center",
  gap: "2",
  whiteSpace: "nowrap",
  animation: "fadeIn token(durations.normal) ease-out",
  _reducedMotion: { animation: "none" },
  "& > [data-toast-clear-all]": {
    borderRadius: "full",
    "--ledge-radius": "token(radii.full)",
    paddingInline: "3",
    boxShadow: "popover",
  },
});

/** "2 more", a label pill beside Clear All. */
const moreStyles = css({
  display: "inline-flex",
  alignItems: "center",
  minHeight: "control.sm",
  paddingInline: "3",
  borderRadius: "full",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "border.default",
  background: "bg.surface",
  boxShadow: "popover",
  color: "fg.muted",
  fontFamily: "body",
  fontSize: "xs",
  fontWeight: "medium",
});

export interface ToasterProps {
  /** How many toasts show at once; older ones wait behind "N more". */
  visibleToasts?: number;
  /** Names the notifications region. */
  label?: string;
  clearAllLabel?: string;
  /** The count of hidden toasts, such as "2 more". */
  moreLabel?: (count: number) => string;
  /**
   * Keep every toast until it is dismissed, ignoring their durations, for
   * people who need more time to read or reach them.
   */
  keepUntilDismissed?: boolean;
}

/**
 * Where toasts render. They stack front to back, the newest in front and up
 * to `visibleToasts - 1` older ones peeking out behind it; hovering the
 * stack, or moving keyboard focus into it, fans them out and holds every
 * toast's timer. Alt+T moves focus to the stack. UIProvider mounts it once.
 * Show toasts with `toast.*` or `useToast()`.
 */
export function Toaster(props: ToasterProps) {
  const { t } = useTranslation();
  const {
    visibleToasts = 3,
    label = t("ui.toaster.label", "Notifications"),
    clearAllLabel = t("ui.toaster.clear-all", "Clear All"),
    moreLabel = (count) => t("ui.toaster.more", "{{count}} more", { count }),
    keepUntilDismissed = false,
  } = props;

  // A toast with an action says how to reach it: the toasts come after the
  // page, so Alt+T is the quick way there.
  const announce = useAnnounce();
  const announceToast = useCallback(
    ({ message, action }: ToastAnnouncement) =>
      announce(
        action
          ? t(
              "ui.toaster.announcement-with-action",
              "{{message}}. {{action}} available, press Alt+T",
              { message, action },
            )
          : message,
      ),
    [announce, t],
  );
  useLayoutEffect(
    () => subscribeToToastAnnouncements(announceToast),
    [announceToast],
  );

  // Toasts are announced through the library's announcer, so Sonner's region
  // must not read them a second time.
  const regionRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const region = regionRef.current;
    if (!region) return;
    region.setAttribute("aria-live", "off");
    region.removeAttribute("aria-relevant");
    region.removeAttribute("aria-atomic");
  });

  const { toasts } = useSonner();

  // Sonner fans the stack out on hover only. Keyboard focus inside it fans
  // it out too, so the toast or button that has focus is never hidden behind
  // the front one. Sonner's `expand` is that switch; left on, as it was, the
  // toasts never stack.
  const focusWithin = useFocusWithin(regionRef, toasts);
  useCollapseAfterRemoval(regionRef);
  const viewportRef = useRef<HTMLDivElement>(null);
  useHoldToastTimers(viewportRef, toasts, keepUntilDismissed);
  const count = toasts.filter((item) => !item.delete).length;
  const hidden = Math.max(0, count - visibleToasts);
  const showFooter = count > 1;
  const footerSpace = showFooter ? ` + ${FOOTER_SPACE}px` : "";
  const bottom = `calc(${BASE_OFFSET}${footerSpace})`;
  const mobileBottom = `calc(${MOBILE_BASE_OFFSET}${footerSpace})`;

  // The wrapper marks the toasts so dialogs and drawers ignore presses on
  // them (`isPressOnToasts`). Its `aria-live="off"` announces nothing: an
  // open modal hides everything outside itself from screen readers except
  // live regions, and this keeps Clear All in reach with the toasts.
  const viewport = {
    [toastViewportAttribute]: "",
    "aria-live": "off",
  } as const;

  return (
    <div ref={viewportRef} {...viewport}>
      <SonnerToaster
        ref={regionRef}
        position="bottom-right"
        duration={Infinity}
        expand={focusWithin}
        visibleToasts={visibleToasts}
        gap={14}
        customAriaLabel={t("ui.toaster.region-label", "{{label}} (Alt+T)", {
          label,
        })}
        className={toasterStyles}
        style={{ "--width": `${TOAST_WIDTH}px` } as CSSProperties}
        offset={{ bottom, right: SIDE_OFFSET }}
        mobileOffset={{ bottom: mobileBottom, left: 16, right: 16 }}
        toastOptions={{ unstyled: true, className: toastItemStyles }}
      />
      {showFooter && (
        <div className={`ui-root ${footerStyles}`} data-toast-footer="">
          {hidden > 0 && (
            <span className={moreStyles}>{moreLabel(hidden)}</span>
          )}
          <Button
            variant="outline"
            size="sm"
            startIcon={<Broom weight="bold" />}
            data-toast-clear-all=""
            onClick={() => toast.dismissAll()}
          >
            {clearAllLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
