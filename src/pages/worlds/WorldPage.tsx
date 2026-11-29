import { useLocation, useNavigate } from "react-router";

import { PageContent } from "components/Layout";
import { WorldPanel } from "components/worlds/WorldPanel";
import { WorldReferenceSidebar } from "components/worlds/reference/WorldReferenceSidebar";
import {
  type ParsedWorldViewPath,
  type WorldNavigation,
  getWorldViewPath,
  parseWorldViewPath,
} from "components/worlds/worldNavigation";

import { Page404 } from "pages/404Page/404Page";
import { pathConfig } from "pages/pathConfig";

import { useDocumentTitle } from "hooks/useDocumentTitle";
import {
  PageCategory,
  useSendPageViewEvent,
} from "hooks/useSendPageViewEvents";

import { useWorldStore } from "stores/world.store";

import { WorldPageLayout } from "./WorldPageLayout";

// One catchall route renders every world destination; the path is read only
// by parseWorldViewPath, and one it does not know is a 404.
export default function WorldPage() {
  const parsed = parseWorldViewPath(useLocation().pathname);
  return parsed ? <WorldPageContent parsed={parsed} /> : <Page404 />;
}

function WorldPageContent(props: { parsed: ParsedWorldViewPath }) {
  const { parsed } = props;
  const { worldId } = parsed;
  useSendPageViewEvent(PageCategory.World);

  const navigate = useNavigate();
  const worldName = useWorldStore((store) =>
    store.worldId === worldId ? store.world?.name : undefined,
  );
  useDocumentTitle(worldName);

  const navigation: WorldNavigation = {
    view: parsed.view,
    getLinkProps: (target) => ({
      href: getWorldViewPath(worldId, target),
    }),
    navigate: (target) => navigate(getWorldViewPath(worldId, target)),
  };

  const view = parsed.view;
  const categoryId =
    view.type === "category" ||
    view.type === "entry" ||
    view.type === "category-settings"
      ? view.categoryId
      : undefined;

  return (
    // Destination state belongs to the URL; the shared panel also renders
    // these destinations as independent Notes tabs inside a game.
    <PageContent disablePadding viewHeight="max-full">
      <WorldPageLayout
        world={
          <WorldPanel
            worldId={worldId}
            navigation={navigation}
            onWorldDeleted={() => {
              navigate(pathConfig.worldSelect);
            }}
          />
        }
        reference={(options) => (
          <WorldReferenceSidebar
            worldId={worldId}
            categoryId={categoryId}
            {...options}
          />
        )}
      />
    </PageContent>
  );
}
