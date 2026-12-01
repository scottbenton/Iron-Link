import type { NavigationLinkProps } from "components/LinkComponent";

/** One step of a world destination's breadcrumb trail. */
export interface WorldBreadcrumb {
  key: string;
  label: string;
  id?: string;
  /** Leave out for the destination being shown. */
  linkProps?: NavigationLinkProps;
}
