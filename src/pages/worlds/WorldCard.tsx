import { useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { Card, CardHeader, CardLinkOverlay } from "ui/components/Card";
import { Box } from "ui/primitives";

import { pathConfig } from "pages/pathConfig";

import { IUsersWorld } from "services/worlds.service";

import { useWorldRulesetNames } from "./useWorldRulesetNames";

export interface WorldCardProps {
  worldId: string;
  world: IUsersWorld;
}

export function WorldCard(props: WorldCardProps) {
  const { worldId, world } = props;
  const { t } = useTranslation();
  const rules = useWorldRulesetNames(worldId, world.settingKey);

  const rulesLabel = !rules
    ? t("worlds.list.loading-rules", "Loading rules…")
    : rules.error
      ? t("worlds.list.rules-error", "Rules unavailable")
      : rules.names.length
        ? rules.source === "games"
          ? t("worlds.list.game-rules", "Game rules: {{names}}", {
              names: rules.names.join(" · "),
            })
          : t("worlds.list.setting-rules", "Setting rules: {{names}}", {
              names: rules.names.join(" · "),
            })
        : rules.source === "games"
          ? t("worlds.list.no-game-rules", "No game rules")
          : t("worlds.list.no-setting-rules", "No setting rules");

  return (
    <Card render={<li />}>
      <CardHeader
        titleAs="h2"
        title={
          <CardLinkOverlay
            render={<LinkComponent href={pathConfig.world(worldId)} />}
          >
            <Box
              as="span"
              fontFamily="heading"
              textTransform="uppercase"
              letterSpacing="label"
            >
              {world.name}
            </Box>
          </CardLinkOverlay>
        }
        subtitle={rulesLabel}
      />
    </Card>
  );
}
