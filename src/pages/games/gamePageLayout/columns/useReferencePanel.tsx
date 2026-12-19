import { useTranslation } from "react-i18next";

import { ErrorBoundary } from "components/ErrorBoundary";

import { BookOpenIcon } from "ui/icons";
import { LayoutPanel } from "ui/layout";

import { ReferenceSidebarContents } from "pages/games/characterSheet/components/ReferenceSidebarContents";

import { SheetFirstBlockId } from "../blocks/sheetFirstLayout";
import { REFERENCE_ID } from "../hooks/useGameKeybinds";
import { BlockContext } from "./columnSections";
import { useOpenReferenceBlock } from "./useOpenReferenceBlock";
import { useSheetFirstBlocks } from "./useSheetFirstBlocks";

/** Sheet First's reference column, with the blocks its layout keeps there. */
export function useReferencePanel(context: BlockContext): LayoutPanel {
  const { t } = useTranslation();
  const blocks = useSheetFirstBlocks("reference", context);
  const [section, setSection] = useOpenReferenceBlock(context);

  return {
    id: "reference",
    title: t("game.reference", "Reference"),
    icon: <BookOpenIcon />,
    headingId: REFERENCE_ID,
    sections: blocks.map((block) => ({
      id: block.id,
      title: block.title,
      icon: block.icon,
    })),
    activeSectionId: section,
    onActiveSectionChange: (id) => setSection(id as SheetFirstBlockId),
    content: (
      <ErrorBoundary>
        <ReferenceSidebarContents context={context} />
      </ErrorBoundary>
    ),
  };
}
