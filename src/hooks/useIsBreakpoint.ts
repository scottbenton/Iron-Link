import { useBreakpoint } from "ui/hooks/useBreakpoint";

export type { BreakpointComparator } from "ui/hooks/useBreakpoint";

/**
 * Whether the screen is above, below or within a breakpoint, using the
 * library's queries so the app's layout switches with the library's CSS
 * (`ui/theme/breakpoints.ts`).
 */
export const useIsBreakpoint = useBreakpoint;
