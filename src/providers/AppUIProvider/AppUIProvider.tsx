import { PropsWithChildren } from "react";

import { DataswornRulesTextProvider } from "components/datasworn/DataswornRulesTextProvider";

import { ConfirmOptions } from "ui/components/ConfirmDialog";
import { UIProvider } from "ui/components/UIProvider";

import { useAccessibilityState } from "stores/accessibility.store";
import {
  useAnnouncement,
  useAnnouncementId,
  useSetAnnouncement,
} from "stores/appState.store";

// Every confirm in the app asks before deleting or removing something, so
// each one is red with Cancel focused first.
const confirmDefaults: ConfirmOptions = { tone: "danger" };

/**
 * Mounts the UI library on the app's own stores: library announcements go
 * through `useSetAnnouncement`, so the page's region and library dialogs' and
 * drawers' regions all read one store. `useConfirm`
 * and snackbars render through the library too. Rules text opens its
 * `datasworn:` links the app's way. Toasts stay until dismissed when the
 * Accessibility Settings say so.
 */
export function AppUIProvider(props: PropsWithChildren) {
  const { children } = props;
  const announce = useSetAnnouncement();
  const message = useAnnouncement();
  const nonce = useAnnouncementId();
  const keepToastsUntilDismissed = useAccessibilityState(
    (store) => store.keepNotificationsUntilDismissed,
  );

  return (
    <UIProvider
      announce={announce}
      message={message}
      nonce={nonce}
      confirmDefaults={confirmDefaults}
      keepToastsUntilDismissed={keepToastsUntilDismissed}
    >
      <DataswornRulesTextProvider>{children}</DataswornRulesTextProvider>
    </UIProvider>
  );
}
