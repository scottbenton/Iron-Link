/// <reference types="vite/client" />
/// <reference types="vite-plugin-svgr/client" />

// package.json's version, set by vite.config.ts. Undefined outside npm
// scripts (npm_package_version is unset), so read it with getAppVersion.
declare const APP_VERSION: string | undefined;

declare global {
  namespace React {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface HTMLAttributes<T> {
      sx?:
        | React.CSSProperties
        | ((theme: Theme) => React.CSSProperties)
        | ReadonlyArray<
            React.CSSProperties | ((theme: Theme) => React.CSSProperties)
          >;
    }
  }
}
