import { CalendarSlashIcon } from "@phosphor-icons/react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { css } from "styled-system/css";

import { Text } from "../../components/Text";
import {
  pageStyles,
  sectionStyles,
} from "../../docs/foundations/foundationStyles";
import { Icon, IconSize } from "../Icon";
import * as icons from "../index";
import type { IconWeight } from "../index";

const meta: Meta = {
  title: "Foundations/Icons",
  parameters: { layout: "fullscreen" },
};
export default meta;

const codeStyles = css({ fontFamily: "mono", fontSize: "xs" });

const rowStyles = css({
  display: "flex",
  alignItems: "end",
  gap: "6",
  flexWrap: "wrap",
});

const sizes: IconSize[] = ["sm", "md", "lg"];

/**
 * `Icon` sizes and colours. `inherit` (the default) follows the text around
 * it. Give `label` only when the icon means something on its own.
 */
export const SizesAndColors: StoryObj = {
  render: () => (
    <div className={pageStyles}>
      <div className={rowStyles}>
        {sizes.map((size) => (
          <div key={size} className={sectionStyles}>
            <Icon icon={icons.DiceFiveIcon} size={size} />
            <Text variant="caption" color="muted">
              {size}
            </Text>
          </div>
        ))}
      </div>
      <div className={rowStyles}>
        {(
          [
            "default",
            "muted",
            "accent",
            "success",
            "warning",
            "danger",
          ] as const
        ).map((color) => (
          <div key={color} className={sectionStyles}>
            <Icon icon={icons.InfoIcon} size="lg" color={color} />
            <Text variant="caption" color="muted">
              {color}
            </Text>
          </div>
        ))}
      </div>
      <Text>
        Inline with text <Icon icon={icons.LockIcon} label="Locked" /> at the
        text size.
      </Text>
    </div>
  ),
};

const weights: IconWeight[] = [
  "thin",
  "light",
  "regular",
  "bold",
  "fill",
  "duotone",
];

const slashedIcons = [
  { name: "ImageSlashIcon (ours)", Glyph: icons.ImageSlashIcon },
  { name: "EyeSlashIcon", Glyph: icons.EyeSlashIcon },
  { name: "CalendarSlashIcon", Glyph: CalendarSlashIcon },
];

const weightGridStyles = css({
  display: "grid",
  gridTemplateColumns: "max-content repeat(6, max-content)",
  alignItems: "center",
  gap: "4",
});

/**
 * `ImageSlashIcon` is our own, made with `createIcon`. It follows Phosphor's
 * slashed icons: the slash is each weight's line width, lines below it run
 * into it, and lines above it stop short with round ends. Phosphor's
 * EyeSlash and CalendarSlash are here to compare, at every weight.
 */
export const SlashedIcons: StoryObj = {
  render: () => (
    <div className={pageStyles}>
      <div className={weightGridStyles}>
        <span />
        {weights.map((weight) => (
          <Text key={weight} variant="caption" color="muted">
            {weight}
          </Text>
        ))}
        {slashedIcons.map(({ name, Glyph }) => (
          <SlashedRow key={name} name={name} Glyph={Glyph} />
        ))}
      </div>
      <div className={rowStyles}>
        {sizes.map((size) => (
          <div key={size} className={sectionStyles}>
            <Icon icon={icons.ImageSlashIcon} size={size} />
            <Text variant="caption" color="muted">
              {size}
            </Text>
          </div>
        ))}
      </div>
    </div>
  ),
};

function SlashedRow(props: { name: string; Glyph: icons.PhosphorIcon }) {
  const { name, Glyph } = props;
  return (
    <>
      <span className={codeStyles}>{name}</span>
      {weights.map((weight) => (
        <Glyph key={weight} size={64} weight={weight} aria-hidden />
      ))}
    </>
  );
}
