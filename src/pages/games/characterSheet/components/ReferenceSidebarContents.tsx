import { useTranslation } from "react-i18next";

import {
  ColumnTabPanel,
  ColumnTabs,
  useOpenReferenceBlock,
  useSheetFirstBlocks,
} from "pages/games/gamePageLayout/columns";

// Sheet First's reference column: the blocks its layout keeps there, by
// default Moves, Oracles, the Game Log and, with the second screen on, its
// settings.
export function ReferenceSidebarContents() {
  const { t } = useTranslation();

  const [currentTab, setCurrentTab] = useOpenReferenceBlock();
  const blocks = useSheetFirstBlocks("reference");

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
      {blocks.map((block) => {
        const Content = block.content;
        return (
          <ColumnTabPanel key={block.id} value={block.id} fill flush>
            <Content open={currentTab === block.id} />
          </ColumnTabPanel>
        );
      })}
    </ColumnTabs>
  );
}
