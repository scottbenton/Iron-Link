import { useCallback, useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "ui/components/Accordion";
import { Button } from "ui/components/Button";
import { CopyButton } from "ui/components/CopyButton";
import { Text } from "ui/components/Text";
import { Box, Stack } from "ui/primitives";

import { useGameId } from "pages/games/gamePageLayout/hooks/useGameId";

import { useSecondScreenStore } from "stores/secondScreen.store";

const DISPLAY_WIDTH = 1920;
const DISPLAY_HEIGHT = 1080;

interface SecondScreenSectionSettingsProps {
  /** Leave out the h3, where a dialog's title already says it. */
  hideTitle?: boolean;
}

export function SecondScreenSectionSettings(
  props: SecondScreenSectionSettingsProps,
) {
  const { hideTitle } = props;
  const { t } = useTranslation();

  const gameId = useGameId();
  const link = `${window.location.origin}/games/${gameId}/display`;

  const iframeWindow = useRef<HTMLIFrameElement | null>(null);
  const container = useRef<HTMLDivElement | null>(null);

  const areAllCharactersVisible = useSecondScreenStore(
    (store) => store.areAllCharactersVisible,
  );
  const setAreAllCharactersVisible = useSecondScreenStore(
    (store) => store.setAreAllCharactersVisible,
  );

  const updateAreAllCharactersVisible = useCallback(() => {
    if (gameId) {
      setAreAllCharactersVisible(gameId, !areAllCharactersVisible);
    }
  }, [gameId, areAllCharactersVisible, setAreAllCharactersVisible]);

  // The preview is the 1920 by 1080 display, scaled to the container's
  // width whenever that changes: the dialog opening, the column resizing, or
  // the tab coming back into view.
  useLayoutEffect(() => {
    const box = container.current;
    const frame = iframeWindow.current;
    if (!box || !frame) return;
    const scale = () => {
      const factor = box.offsetWidth / DISPLAY_WIDTH;
      frame.style.transform = `scale(${factor})`;
      box.style.height = `${DISPLAY_HEIGHT * factor}px`;
    };
    scale();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(scale);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <Stack padding="4" gap="4" alignItems="flex-start">
      {!hideTitle && (
        <Text variant="h4" as="h3">
          {t("game.second-screen.title", "Second Screen")}
        </Text>
      )}
      <CopyButton
        text={link}
        label={t("game.second-screen.copy-button", "Copy Second Screen Link")}
      />
      <Button onClick={updateAreAllCharactersVisible}>
        {areAllCharactersVisible
          ? t(
              "game.second-screen.hide-all-characters",
              "Hide Character Sidebar",
            )
          : t(
              "game.second-screen.show-all-characters",
              "Show Character Sidebar",
            )}
      </Button>
      <Stack gap="1" alignSelf="stretch">
        <Text variant="eyebrow" as="p">
          {t("game.second-screen.current-state", "Current View")}
        </Text>
        {/* The frame sits out of the flow, so its 1920px width never widens
            the column holding it (a dialog body's grid track grows to fit
            its content); the box takes its height from the scale. */}
        <Box
          ref={container}
          position="relative"
          overflow="hidden"
          borderWidth="1px"
          borderStyle="solid"
          borderColor="border.default"
          borderRadius="md"
        >
          <iframe
            ref={iframeWindow}
            title={t("game.second-screen.preview", "Second screen preview")}
            src={link}
            width={DISPLAY_WIDTH}
            height={DISPLAY_HEIGHT}
            style={{
              position: "absolute",
              insetBlockStart: 0,
              insetInlineStart: 0,
              border: "none",
              transformOrigin: "0 0",
            }}
          />
        </Box>
      </Stack>
      <Accordion css={{ alignSelf: "stretch" }}>
        <AccordionItem>
          <AccordionTrigger headingLevel={hideTitle ? 3 : 4}>
            {t("game.second-screen.explainer", "How to use the second screen")}
          </AccordionTrigger>
          <AccordionPanel>
            <Stack gap="2">
              <Text>
                {t(
                  "game.second-screen.explainer.content",
                  "The second screen can be used to display information to players. I have used it on the back of my DM screen to share information and art with my players.",
                )}
              </Text>
              <Text>
                {t(
                  "game.second-screen.explainer.content-2",
                  "You can use it to display the following information:",
                )}
              </Text>
              <Box
                as="ul"
                css={{
                  listStyleType: "disc",
                  paddingInlineStart: "6",
                  display: "grid",
                  gap: "1",
                }}
              >
                <li>
                  {t(
                    "game.second-screen.explainer.content-2.item-1",
                    "All character statuses (toggleable in the sidebar above)",
                  )}
                </li>
                <li>
                  {t(
                    "game.second-screen.explainer.content-2.item-2",
                    'Character artwork (toggleable from the "Game Overview" > "Characters" tab)',
                  )}
                </li>
                <li>
                  {t(
                    "game.second-screen.explainer.content-2.item-3",
                    'Current status of a progress track (toggleable from the "tracks" tab)',
                  )}
                </li>
                <li>
                  {t(
                    "game.second-screen.explainer.content-2.item-4",
                    'Images from your notes (toggleable by clicking on the image and selecting the "Open on Second Screen" button). The alt text of the image will be used as the title.',
                  )}
                </li>
              </Box>
            </Stack>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
    </Stack>
  );
}
