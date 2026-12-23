import { PropsWithChildren } from "react";

import { UIThemeBridge } from "./UIThemeBridge";

/** Puts the app's colour mode and scheme on the page around its children. */
export function ThemeProvider(props: PropsWithChildren) {
  const { children } = props;

  return (
    <>
      <UIThemeBridge />
      {children}
    </>
  );
}
