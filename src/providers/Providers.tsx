import { PropsWithChildren } from "react";
import { BrowserRouter } from "react-router";

import { AppUIProvider } from "./AppUIProvider";
import { HeadProvider } from "./HeadProvider";
import { MotionProvider } from "./MotionProvider";
import { ThemeProvider } from "./ThemeProvider";

export function Providers(props: PropsWithChildren) {
  const { children } = props;

  return (
    <ThemeProvider>
      <MotionProvider>
        <HeadProvider>
          <BrowserRouter>
            <AppUIProvider>{children}</AppUIProvider>
          </BrowserRouter>
        </HeadProvider>
      </MotionProvider>
    </ThemeProvider>
  );
}
