import { useTranslation } from "react-i18next";

import { Checkbox } from "ui/components/Checkbox";
import { Text } from "ui/components/Text";
import { Stack } from "ui/primitives";

import { useAccessibilityState } from "stores/accessibility.store";

/** Whether notifications that close themselves stay until dismissed. */
export function NotificationSettings() {
  const { t } = useTranslation();

  const keepUntilDismissed = useAccessibilityState(
    (store) => store.keepNotificationsUntilDismissed,
  );
  const setKeepUntilDismissed = useAccessibilityState(
    (store) => store.setKeepNotificationsUntilDismissed,
  );

  return (
    <Stack gap="2">
      <Text variant="h3" as="h3">
        {t("a11y.notifications", "Notifications")}
      </Text>
      <Checkbox
        label={t(
          "a11y.keep-notifications",
          "Keep notifications until dismissed",
        )}
        description={t(
          "a11y.keep-notifications-description",
          "Notifications such as Undo normally close after 10 seconds. Keep them open until you dismiss them.",
        )}
        checked={keepUntilDismissed}
        onCheckedChange={setKeepUntilDismissed}
      />
    </Stack>
  );
}
