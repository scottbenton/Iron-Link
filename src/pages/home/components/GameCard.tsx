import { CSSProperties, useId } from "react";
import { Trans, useTranslation } from "react-i18next";

import { LinkComponent } from "components/LinkComponent";

import { Card, CardLinkOverlay } from "ui/components/Card";
import { GradientBox } from "ui/components/GradientBox";
import { Link } from "ui/components/Link";
import { Text } from "ui/components/Text";
import { VisuallyHidden } from "ui/components/VisuallyHidden";
import { Flex } from "ui/primitives";
import { focusRing } from "ui/styles/focus";
import { SchemeName, ringGradient, schemeScopeStyle, schemes } from "ui/theme";

export interface GameCardProps {
  name: string;
  pitch: string;
  /** The colour scheme the game is known by. The page's, by default. */
  scheme?: SchemeName;
  /**
   * Where the game's rules are in the Reference, if it has a tab there.
   * With it the whole card is a link there, ringed in the scheme's
   * gradient, which turns while the card is hovered or focused. Without
   * it the card is a plain one.
   */
  rulesHref?: string;
  /**
   * The publisher's page for the game. A second link at the card's foot,
   * which opens in a new tab.
   */
  productHref?: string;
}

/** One game: its name, a line about it and the way to its rules. */
export function GameCard(props: GameCardProps) {
  const { name, pitch, scheme, rulesHref, productHref } = props;
  const { t } = useTranslation();
  const readRulesId = useId();

  if (!rulesHref) {
    return (
      // One row as tall as the card, so the words fill it.
      <Card
        padding="none"
        render={<li />}
        css={{ gridTemplateRows: "minmax(0, 1fr)" }}
      >
        <Flex direction="column" gap="2" height="100%" padding="4">
          <Text variant="h3" as="h3">
            {name}
          </Text>
          <Text variant="bodySm" color="muted">
            {pitch}
          </Text>
        </Flex>
      </Card>
    );
  }
  return (
    <GradientBox
      as="li"
      spin="hover"
      // The card is one link, so it rings when the link has keyboard focus.
      css={{ "&:has(a:focus-visible)": focusRing.outset }}
      data-scheme-scope={scheme ? "" : undefined}
      style={
        scheme &&
        ({
          ...schemeScopeStyle(schemes[scheme]),
          "--gradient-box-fill": ringGradient(schemes[scheme]),
        } as CSSProperties)
      }
    >
      <Flex direction="column" gap="2" height="100%" padding="4">
        <Text variant="h3" as="h3">
          {/* Named by the game, which keeps the heading the game's name, and
              described by the card's "Read the Rules", which says where it
              goes. */}
          <CardLinkOverlay
            render={
              <LinkComponent href={rulesHref} aria-describedby={readRulesId} />
            }
          >
            {name}
          </CardLinkOverlay>
        </Text>
        <Text variant="bodySm" color="muted">
          {pitch}
        </Text>
        {/* Pushed to the foot of the card, so these line up along a row. */}
        <Flex
          as="span"
          wrap="wrap"
          alignItems="baseline"
          justifyContent="space-between"
          columnGap="3"
          rowGap="1"
          marginBlockStart="auto"
          paddingBlockStart="1"
        >
          <Text variant="bodySm" color="accent" as="span" id={readRulesId}>
            {t("home.games.read-rules", "Read the Rules")}
          </Text>
          {productHref && (
            // A link of its own inside the card, lifted over the card's.
            <Text
              variant="bodySm"
              as="span"
              css={{ position: "relative", zIndex: 2 }}
            >
              <Link href={productHref} external color="muted" underline="hover">
                <Trans
                  i18nKey="home.games.get-the-game"
                  defaults="Get the Game<hidden>, {{name}}</hidden>"
                  values={{ name }}
                  components={{ hidden: <VisuallyHidden /> }}
                />
              </Link>
            </Text>
          )}
        </Flex>
      </Flex>
    </GradientBox>
  );
}
