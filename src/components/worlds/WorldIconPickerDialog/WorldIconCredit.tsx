import { Trans } from "react-i18next";

import { Link } from "ui/components/Link";
import { Text } from "ui/components/Text";

// Credits the icon sets the picker draws from.
export function WorldIconCredit() {
  return (
    <Text variant="caption" color="muted">
      <Trans
        i18nKey="worlds.categories.icon-credit"
        defaults="Icons by <gameIcons>Game Icons</gameIcons> (<license>CC BY 3.0</license>) · <phosphor>Phosphor</phosphor>"
        components={{
          gameIcons: <Link href="https://game-icons.net/" external />,
          license: (
            <Link
              href="https://creativecommons.org/licenses/by/3.0/"
              external
            />
          ),
          phosphor: <Link href="https://phosphoricons.com/" external />,
        }}
      />
    </Text>
  );
}
