import type { Registered } from './register';

export type BorderWidthToken = Registered<"BorderWidthToken", "hairline" | "ledge">

export type BreakpointToken = Registered<"BreakpointToken", "lg" | "md" | "sm" | "xl">

export type ColorToken = Registered<"ColorToken", "accent.edge" | "accent.fg" | "accent.onSolid" | "accent.soft" | "accent.solid" | "accent.solidHover" | "accent.solidPressed" | "amber.400" | "amber.50" | "amber.700" | "amber.950" | "backdrop" | "bg.canvas" | "bg.chip" | "bg.chipPressed" | "bg.emphasized" | "bg.field" | "bg.muted" | "bg.stat" | "bg.statPressed" | "bg.strip" | "bg.surface" | "black" | "border.control" | "border.default" | "border.edge" | "border.stat" | "border.subtle" | "colorPalette" | "colorPalette.100" | "colorPalette.200" | "colorPalette.300" | "colorPalette.400" | "colorPalette.50" | "colorPalette.500" | "colorPalette.600" | "colorPalette.700" | "colorPalette.800" | "colorPalette.900" | "colorPalette.950" | "colorPalette.canvas" | "colorPalette.chip" | "colorPalette.chipPressed" | "colorPalette.control" | "colorPalette.dark.fg" | "colorPalette.dark.onSolid" | "colorPalette.dark.solid" | "colorPalette.default" | "colorPalette.disabled" | "colorPalette.edge" | "colorPalette.emphasized" | "colorPalette.end" | "colorPalette.fg" | "colorPalette.field" | "colorPalette.hover" | "colorPalette.light.fg" | "colorPalette.light.onSolid" | "colorPalette.light.solid" | "colorPalette.muted" | "colorPalette.onChip" | "colorPalette.onSolid" | "colorPalette.pressed" | "colorPalette.selected" | "colorPalette.soft" | "colorPalette.solid" | "colorPalette.solidHover" | "colorPalette.solidPressed" | "colorPalette.start" | "colorPalette.stat" | "colorPalette.statPressed" | "colorPalette.strip" | "colorPalette.subtle" | "colorPalette.surface" | "current" | "cursed.fg" | "cursed.soft" | "danger.edge" | "danger.fg" | "danger.onSolid" | "danger.soft" | "danger.solid" | "danger.solidHover" | "danger.solidPressed" | "emerald.400" | "emerald.50" | "emerald.700" | "emerald.950" | "fg.default" | "fg.disabled" | "fg.muted" | "fg.onChip" | "fg.subtle" | "focusRing" | "gray.100" | "gray.200" | "gray.300" | "gray.400" | "gray.50" | "gray.500" | "gray.600" | "gray.700" | "gray.800" | "gray.900" | "gray.950" | "info.fg" | "info.soft" | "lime.400" | "lime.50" | "lime.700" | "lime.950" | "overlay.hover" | "overlay.pressed" | "overlay.selected" | "red.400" | "red.50" | "red.700" | "red.950" | "ring.end" | "ring.start" | "scheme.dark.fg" | "scheme.dark.onSolid" | "scheme.dark.solid" | "scheme.light.fg" | "scheme.light.onSolid" | "scheme.light.solid" | "sky.400" | "sky.50" | "sky.700" | "sky.950" | "success.fg" | "success.soft" | "transparent" | "warning.fg" | "warning.soft" | "white">

export type DurationToken = Registered<"DurationToken", "fast" | "instant" | "normal" | "ringSpin" | "slow">

export type EasingToken = Registered<"EasingToken", "in" | "inOut" | "out">

export type FontSizeToken = Registered<"FontSizeToken", "2xl" | "2xs" | "3xl" | "5xl" | "lg" | "md" | "sm" | "xl" | "xs">

export type FontWeightToken = Registered<"FontWeightToken", "bold" | "medium" | "normal" | "semibold">

export type FontToken = Registered<"FontToken", "body" | "heading" | "mono">

export type GradientToken = Registered<"GradientToken", "icon" | "ring">

export type LetterSpacingToken = Registered<"LetterSpacingToken", "label" | "normal" | "wide">

export type LineHeightToken = Registered<"LineHeightToken", "none" | "normal" | "relaxed" | "snug" | "tight">

export type RadiusToken = Registered<"RadiusToken", "full" | "lg" | "md" | "sm" | "xl" | "xs">

export type ShadowToken = Registered<"ShadowToken", "dialog" | "field" | "float" | "ledge" | "popover">

export type SizeToken = Registered<"SizeToken", "breakpoint-lg" | "breakpoint-md" | "breakpoint-sm" | "breakpoint-xl" | "control.lg" | "control.md" | "control.row" | "control.sm" | "control.xs" | "fit" | "full" | "icon.lg" | "icon.md" | "icon.sm" | "max" | "min" | "prose" | "touch">

export type SpacingToken = Registered<"SpacingToken", "-0.5" | "-1" | "-1.5" | "-10" | "-12" | "-16" | "-2" | "-3" | "-4" | "-5" | "-6" | "-8" | "-sink" | "0" | "0.5" | "1" | "1.5" | "10" | "12" | "16" | "2" | "3" | "4" | "5" | "6" | "8" | "lift" | "sink">

export type ZIndexToken = Registered<"ZIndexToken", "dialog" | "drawer" | "popover" | "sticky" | "toast" | "tooltip">

interface LocalTokens {
  borderWidths: BorderWidthToken
  breakpoints: BreakpointToken
  colors: ColorToken
  durations: DurationToken
  easings: EasingToken
  fontSizes: FontSizeToken
  fontWeights: FontWeightToken
  fonts: FontToken
  gradients: GradientToken
  letterSpacings: LetterSpacingToken
  lineHeights: LineHeightToken
  radii: RadiusToken
  shadows: ShadowToken
  sizes: SizeToken
  spacing: SpacingToken
  zIndex: ZIndexToken
}

export interface Tokens extends Registered<"Tokens", LocalTokens> {}

export type Token = Registered<"Token", `borderWidths.${BorderWidthToken}` | `breakpoints.${BreakpointToken}` | `colors.${ColorToken}` | `durations.${DurationToken}` | `easings.${EasingToken}` | `fontSizes.${FontSizeToken}` | `fontWeights.${FontWeightToken}` | `fonts.${FontToken}` | `gradients.${GradientToken}` | `letterSpacings.${LetterSpacingToken}` | `lineHeights.${LineHeightToken}` | `radii.${RadiusToken}` | `shadows.${ShadowToken}` | `sizes.${SizeToken}` | `spacing.${SpacingToken}` | `zIndex.${ZIndexToken}`>

export type ColorOpacityModifier = Registered<"ColorOpacityModifier", `${number}`>

export type ColorOpacityToken = Registered<"ColorOpacityToken", `colors.${ColorToken}/${ColorOpacityModifier}`>

export type TokenPath = Token | ColorOpacityToken

export type ColorPalette = Registered<"ColorPalette", "accent" | "amber" | "backdrop" | "bg" | "black" | "border" | "current" | "cursed" | "danger" | "emerald" | "fg" | "focusRing" | "gray" | "info" | "lime" | "overlay" | "red" | "ring" | "scheme" | "scheme.dark" | "scheme.light" | "sky" | "success" | "transparent" | "warning" | "white">

export type TokenValue<T extends string> = T extends keyof Tokens ? Tokens[T] : never