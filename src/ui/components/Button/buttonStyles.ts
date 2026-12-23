import { focusRing } from "ui/styles/focus";
import { ledgeHeight, ledgeLayers } from "ui/styles/ledge";

import { cva } from "styled-system/css";

/** The selector for a disabled button that is not busy. */
const disabled = "&:is(:disabled, [data-disabled]):not([data-busy])";

/**
 * The gradient button's parts: the ring (a spinning `GradientBox` filling
 * the button), the dark face inside it, and the ledge (a second, darker
 * spinning `GradientBox` under the ring). Their rules are keyed on data
 * attributes as well as their class, so they never race the GradientBox's
 * own styles in the stylesheet.
 */
export const gradientRingStyles = "ui-button-gradient-ring";
export const gradientLedgeStyles = "ui-button-gradient-ledge";
export const gradientFaceStyles = "ui-button-gradient-face";

/**
 * The tactile button. It sits on a solid ledge (drawn as a layer under its
 * face, see `ledgeLayers`), and a press sinks it onto the ledge. Colours
 * come from the --btn-* variables each variant sets, so hover and press
 * follow the variant without a rule per variant.
 */
export const buttonStyles = cva({
  base: {
    "--btn-bg": "{colors.bg.surface}",
    "--btn-fg": "{colors.fg.default}",
    "--btn-border": "{colors.border.control}",
    "--btn-edge": "{colors.border.control}",
    "--btn-hover": "{colors.bg.muted}",
    "--btn-press": "{colors.bg.emphasized}",
    // The label's inline padding, which the gradient variant moves inside
    // its ring.
    "--btn-pad": "token(spacing.4)",
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "2",
    flexShrink: 0,
    minHeight: "control.md",
    paddingInline: "4",
    borderRadius: "md",
    borderWidth: "1px",
    borderStyle: "solid",
    ...ledgeLayers(),
    "--ledge-face": "var(--btn-bg)",
    "--ledge-border": "var(--btn-border)",
    "--ledge-edge": "var(--btn-edge)",
    color: "var(--btn-fg)",
    fontFamily: "body",
    fontWeight: "semibold",
    fontSize: "sm",
    lineHeight: "1.2",
    letterSpacing: "0.005em",
    textDecoration: "none",
    whiteSpace: "nowrap",
    cursor: "pointer",
    userSelect: "none",
    WebkitTapHighlightColor: "transparent",
    transform: "translateY(0)",
    transitionProperty: "transform",
    transitionDuration: "fast",
    transitionTimingFunction: "out",
    outline: "none",
    _focusVisible: focusRing.outset,
    _hover: {
      "--ledge-face": "var(--btn-hover)",
      "--ledge-height": ledgeHeight.lifted,
      transform: "translateY(var(--spacing-lift))",
    },
    _pressed: {
      "--ledge-face": "var(--btn-press)",
      "--ledge-height": ledgeHeight.sunk,
      transform: "translateY(var(--spacing-sink))",
      transitionDuration: "instant",
    },
    // A menu or popover trigger keeps the pressed colour while its popup is
    // open, without sinking, so it shows what the popup belongs to.
    "&[data-popup-open]": { "--ledge-face": "var(--btn-press)" },
    [disabled]: {
      cursor: "not-allowed",
      transform: "none",
      color: "fg.subtle",
      "--ledge-face": "{colors.bg.emphasized}",
      "--ledge-border": "{colors.border.default}",
      "--ledge-edge": "{colors.border.default}",
      "--ledge-height": ledgeHeight.rest,
    },
    "&[data-busy]": {
      cursor: "progress",
      transform: "none",
      "--ledge-face": "var(--btn-bg)",
      "--ledge-height": ledgeHeight.rest,
    },
    "& svg": { flex: "none", width: "1.15em", height: "1.15em" },
    _touch: { minHeight: "touch" },
  },
  variants: {
    variant: {
      /** Outlined, for most actions. */
      outline: {},
      /** The one main action in a place. */
      primary: {
        "--btn-bg": "{colors.accent.solid}",
        "--btn-fg": "{colors.accent.onSolid}",
        "--btn-border": "{colors.accent.solid}",
        "--btn-edge": "{colors.accent.edge}",
        "--btn-hover": "{colors.accent.solidHover}",
        "--btn-press": "{colors.accent.solidPressed}",
      },
      /** A destructive action, usually the confirm in a confirm dialog. */
      danger: {
        "--btn-bg": "{colors.danger.solid}",
        "--btn-fg": "{colors.danger.onSolid}",
        "--btn-border": "{colors.danger.solid}",
        "--btn-edge": "{colors.danger.edge}",
        "--btn-hover": "{colors.danger.solidHover}",
        "--btn-press": "{colors.danger.solidPressed}",
      },
      /**
       * The brand call to action, as on the app's main flows (Start Playing,
       * Create Game): white text on a dark face inside a ring of the scheme's
       * gradient, which turns and thickens on hover, focus and press and
       * rests where it stopped otherwise. Use it once on a page; `primary` is
       * the main action everywhere else.
       */
      gradient: {
        "--btn-fg": "{colors.white}",
        "--btn-border": "transparent",
        // The shared face and ledge layers stay empty: as one fixed colour
        // (the ring's end colour, darkened) the ledge went brown against
        // the turning ring and showed as a dark fringe around its rounded
        // corners. The ledge is a second copy of the turning ring, darkened
        // and set the ledge's height lower, under the ring: the ring keeps
        // one width all round and the ledge is always the ring's own colour.
        "--btn-bg": "transparent",
        "--btn-hover": "transparent",
        "--btn-press": "transparent",
        "--btn-edge": "transparent",
        "--btn-ledge": ledgeHeight.rest,
        // How much darker the ledge is than the ring. Light mode stays
        // lighter, since a dark ledge under a bright ring reads as mud; the
        // saturation keeps it from going grey.
        "--btn-ledge-filter": "brightness(0.8) saturate(1.15)",
        _dark: { "--btn-ledge-filter": "brightness(0.62) saturate(1.15)" },
        // The ring's width and the face's colour, read by the parts inside.
        // `--btn-face-base` is the face at rest; hover and press mix from it,
        // so a button with another face (the roll button's chip) sets only
        // that one.
        "--btn-ring": "2px",
        "--btn-face-base": "{colors.gray.900}",
        "--btn-face": "var(--btn-face-base)",
        "--ledge-border-width": "0px",
        alignItems: "stretch",
        borderWidth: 0,
        _hover: {
          "--btn-ring": "3px",
          "--btn-ledge": ledgeHeight.lifted,
          "--btn-face":
            "color-mix(in oklab, var(--btn-face-base) 82%, {colors.gray.700})",
        },
        _focusVisible: { "--btn-ring": "3px" },
        _pressed: {
          "--btn-ring": "3px",
          "--btn-ledge": ledgeHeight.sunk,
          "--btn-face":
            "color-mix(in oklab, var(--btn-face-base) 60%, {colors.black})",
        },
        [disabled]: {
          "--btn-fg": "{colors.fg.subtle}",
          "--btn-ring": "2px",
          "--btn-face": "{colors.bg.emphasized}",
          "--ledge-face": "transparent",
          "--ledge-border": "transparent",
          "--ledge-edge": "transparent",
        },
        [`& .${gradientRingStyles}[data-gradient-ring]`]: {
          display: "flex",
          flex: "1 1 auto",
          minWidth: 0,
          padding: "var(--btn-ring)",
          transitionProperty: "padding",
          transitionDuration: "fast",
          transitionTimingFunction: "out",
          _reducedMotion: { transitionDuration: "0s" },
        },
        // The ledge: the ring's shape, set lower by the ledge's height and
        // behind it, so it shows exactly where a box-shadow ledge would,
        // round the bottom corners included. It is clipped above the point
        // where the ring's bottom corners start to curve, which keeps it out
        // from behind the ring's straight, anti-aliased sides (a box-shadow
        // never paints under its own box; this copy would).
        [`& .${gradientLedgeStyles}[data-gradient-ledge]`]: {
          position: "absolute",
          insetInline: 0,
          top: "var(--btn-ledge)",
          bottom: "calc(-1 * var(--btn-ledge))",
          clipPath:
            "inset(calc(100% - token(radii.md) - var(--btn-ledge)) 0 0 0)",
          filter: "var(--btn-ledge-filter)",
          pointerEvents: "none",
          transitionProperty: "top, bottom, clip-path",
          transitionDuration: "fast",
          transitionTimingFunction: "out",
          _reducedMotion: { transitionDuration: "0s" },
        },
        // The ring and its ledge turn together, and only while the button
        // is hovered, focused from the keyboard, pressed or busy.
        [`& :is(.${gradientRingStyles}[data-gradient-ring], .${gradientLedgeStyles}[data-gradient-ledge])::before`]:
          { animationPlayState: "paused" },
        [`&:is(:hover, :focus-visible, :active, [data-busy]) :is(.${gradientRingStyles}[data-gradient-ring], .${gradientLedgeStyles}[data-gradient-ledge])::before`]:
          { animationPlayState: "running" },
        // Disabled: the ring and ledge go flat grey and stop turning.
        [`&:is(:disabled, [data-disabled]):not([data-busy]) :is(.${gradientRingStyles}[data-gradient-ring], .${gradientLedgeStyles}[data-gradient-ledge])`]:
          {
            "--gradient-box-fill":
              "linear-gradient({colors.border.default}, {colors.border.default})",
            "&::before": { animationPlayState: "paused" },
          },
        [`& .${gradientFaceStyles}[data-gradient-face]`]: {
          boxSizing: "border-box",
          display: "inline-flex",
          flex: "1 1 auto",
          alignItems: "center",
          justifyContent: "center",
          gap: "2",
          minWidth: 0,
          paddingInline: "max(0px, calc(var(--btn-pad) - var(--btn-ring)))",
          borderRadius: "max(0px, calc(token(radii.md) - var(--btn-ring)))",
          background: "var(--btn-face)",
          color: "var(--btn-fg)",
          textShadow: "none",
          transitionProperty: "padding, border-radius, background-color",
          transitionDuration: "fast",
          transitionTimingFunction: "out",
          _reducedMotion: { transitionProperty: "background-color" },
        },
      },
      /** No border or ledge: toolbar and dialog-close buttons, low emphasis. */
      ghost: {
        "--btn-bg": "transparent",
        "--btn-border": "transparent",
        "--btn-edge": "transparent",
        "--btn-hover": "{colors.overlay.hover}",
        "--btn-press": "{colors.overlay.pressed}",
        _hover: { transform: "none" },
        _pressed: { transform: "translateY(min(var(--spacing-sink), 1px))" },
        // A ghost link to the page it is on, as in a top bar's nav: in the
        // accent and underlined, so it shows without telling colours apart.
        "&[aria-current=page]": {
          "--btn-fg": "{colors.accent.fg}",
          textDecorationLine: "underline",
          textDecorationThickness: "2px",
          textUnderlineOffset: "0.35em",
        },
        [disabled]: {
          "--ledge-face": "transparent",
          "--ledge-border": "transparent",
          "--ledge-edge": "transparent",
        },
      },
      /** Ghost in the accent colour, for text-like actions. */
      text: {
        "--btn-bg": "transparent",
        "--btn-fg": "{colors.accent.fg}",
        "--btn-border": "transparent",
        "--btn-edge": "transparent",
        "--btn-hover": "{colors.overlay.hover}",
        "--btn-press": "{colors.overlay.pressed}",
        paddingInline: "2",
        _hover: { transform: "none" },
        _pressed: { transform: "none" },
        [disabled]: {
          "--ledge-face": "transparent",
          "--ledge-border": "transparent",
          "--ledge-edge": "transparent",
        },
      },
    },
    size: {
      sm: {
        "--btn-pad": "token(spacing.3)",
        minHeight: "control.sm",
        paddingInline: "3",
        _touch: { minHeight: "control.md" },
      },
      md: {},
      /**
       * A page's one big call to action, as on the home page. Taller than
       * the touch target, so touch keeps the same height.
       */
      lg: {
        "--btn-pad": "token(spacing.6)",
        minHeight: "control.lg",
        paddingInline: "6",
        fontSize: "lg",
        _touch: { minHeight: "control.lg" },
      },
    },
    iconOnly: {
      true: {
        "--btn-pad": "0px",
        paddingInline: 0,
        width: "control.md",
        _touch: { width: "touch" },
      },
    },
    fullWidth: {
      true: { width: "100%" },
    },
  },
  compoundVariants: [
    {
      // The ring fills the button; the label's padding is inside the face.
      variant: "gradient",
      css: { paddingInline: 0 },
    },
    {
      size: "sm",
      iconOnly: true,
      css: { width: "control.sm", _touch: { width: "control.md" } },
    },
    {
      size: "lg",
      iconOnly: true,
      css: { width: "control.lg", _touch: { width: "control.lg" } },
    },
  ],
  defaultVariants: { variant: "outline", size: "md" },
});
