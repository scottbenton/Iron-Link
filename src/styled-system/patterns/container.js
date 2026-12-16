import { getPatternStyles, patternFns } from './runtime';
import { memo } from '../helpers';
import { css } from '../css/index';

const containerConfig = {
  transform(props) {
    const { size, ...rest } = props;
    return {
      position: "relative",
      boxSizing: "border-box",
      width: "full",
      maxWidth: {
        sm: "640px",
        md: "900px",
        lg: "1200px",
        xl: "1440px",
        full: "none"
      }[size] ?? size,
      marginInline: "auto",
      paddingInline: {
        base: "4",
        md: "6"
      },
      ...rest
    };
  },
  defaultValues: { size: "xl" }
}

export function containerRaw(styles) {
  const s = getPatternStyles(containerConfig, styles || {})
  return containerConfig.transform(s, patternFns)
}

export const container = /* @__PURE__ */ Object.assign(/* @__PURE__ */ memo(function container(styles = {}) {
  return css(containerRaw(styles))
}), { raw: containerRaw, propKeys: ["size"] })