import { useTranslation } from "react-i18next";

import { fills } from "pages/games/gamePageLayout/blocks/blockFills";
import {
  BlockContext,
  ColumnTabPanel,
  ColumnTabs,
  useOpenReferenceBlock,
  useSheetFirstBlocks,
} from "pages/games/gamePageLayout/columns";
import { BlockBody } from "pages/games/gamePageLayout/components/BlockBody";

export interface ReferenceSidebarContentsProps {
  context: BlockContext;
}

// Sheet First's reference column: the blocks its layout keeps there, by
// default Moves, Oracles, the Game Log and, with the second screen on, its
// settings. Each panel scrolls on its own under the tabs; a block that
// fills also leaves out the panel's padding.
export function ReferenceSidebarContents(props: ReferenceSidebarContentsProps) {
  const { context } = props;
  const { t } = useTranslation();

  const [currentTab, setCurrentTab] = useOpenReferenceBlock(context);
  const blocks = useSheetFirstBlocks("reference", context);

  return (
    <ColumnTabs
      label={t("character.reference-sidebar-sections", "Reference Sections")}
      sections={blocks.map((block) => ({
        id: block.id,
        title: block.title,
        icon: block.icon,
        unread: block.unread,
      }))}
      value={currentTab}
      onValueChange={setCurrentTab}
      fill
    >
      {blocks.map((block) => (
        <ColumnTabPanel
          key={block.id}
          value={block.id}
          fill
          flush={fills(block.id)}
        >
          <BlockBody
            block={block}
            context={context}
            open={currentTab === block.id}
          />
        </ColumnTabPanel>
      ))}
    </ColumnTabs>
  );
}
