import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "ui/components/Button";
import { useConfirm } from "ui/components/ConfirmDialog";
import { IconButton } from "ui/components/IconButton";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "ui/components/Menu";
import {
  CropIcon,
  DotsThreeIcon,
  DotsThreeVerticalIcon,
  FolderOpenIcon,
  ImageBrokenIcon,
  ImageIcon,
  LockIcon,
  MapTrifoldIcon,
  MonitorArrowUpIcon,
  ShapesIcon,
  TrashIcon,
  UsersThreeIcon,
} from "ui/icons";
import { HStack } from "ui/primitives";

import { useWorldCategoriesStore } from "stores/worldCategories.store";
import { useWorldEntriesStore } from "stores/worldEntries.store";

import { getWorldEntriesLinkingTo } from "lib/worldEntryLinks";

import { IWorldEntry } from "services/worldEntries.service";

import { WorldIconPickerDialog } from "../WorldIconPickerDialog";
import { WorldEntryMoveDialog } from "./WorldEntryMoveDialog";
import { WorldEntryRollEmptyButton } from "./WorldEntryRollEmptyButton";
import { WorldEntryRollEmptyMenuItem } from "./WorldEntryRollEmptyMenuItem";
import { useWorldEntryImage } from "./useWorldEntryImage";
import { useWorldEntryInheritedIcon } from "./useWorldEntryInheritedIcon";
import { useWorldEntrySecondScreen } from "./useWorldEntrySecondScreen";
import {
  WorldEntryVisibility,
  getWorldEntryVisibility,
  getWorldEntryVisibilityPermissions,
} from "./worldEntryPermissions";

export interface WorldEntryActionsProps {
  entry: IWorldEntry;
  variant?: "header" | "card";
  /**
   * For a header with little room: Visible to and Roll empty fields move
   * into More.
   */
  compact?: boolean;
  categoryName: string;
  canShare: boolean;
  canMove?: boolean;
  canEdit?: boolean;
  canDelete: boolean;
  onDeleted: () => void;
  onError: (cause: unknown) => void;
}

const VISIBILITY_OPTIONS = ["guides", "everyone"] as const;

// An entry's actions. At the end of its page's header, who can see it and
// Roll empty fields are buttons and More holds the rest, in one row that
// never wraps; a compact header keeps only More, with the two at its top. On
// its card in a list, everything is in one menu.
// Move to is offered only in categories that nest entries. People who can
// edit the entry get Roll empty fields and, in More, the image items:
// clicking the picture itself is for viewing it.
export function WorldEntryActions(props: WorldEntryActionsProps) {
  const {
    entry,
    variant = "header",
    compact = false,
    categoryName,
    canShare,
    canMove = false,
    canEdit = false,
    canDelete,
    onDeleted,
    onError,
  } = props;
  const { t } = useTranslation();
  const confirm = useConfirm();
  const [moving, setMoving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [choosingIcon, setChoosingIcon] = useState(false);
  const updateEntry = useWorldEntriesStore((store) => store.updateEntry);
  const definitions = useWorldCategoriesStore(
    (store) => store.fieldDefinitions,
  );
  const category = useWorldCategoriesStore(
    (store) => store.categories[entry.categoryId],
  );
  const inheritedIcon = useWorldEntryInheritedIcon(entry);
  const deleteEntry = useWorldEntriesStore((store) => store.deleteEntry);
  const image = useWorldEntryImage(entry, onError);
  const secondScreen = useWorldEntrySecondScreen(entry);
  const mapSecondScreen = useWorldEntrySecondScreen(entry, "map");
  const hasMaps = !!category?.supportsMap;

  const card = variant === "card";
  // Visible to and Roll empty fields sit in the menu rather than beside it.
  const inMenu = card || compact;
  const showEditActions = !card && canEdit;
  const showSecondScreen = !card && secondScreen.available;
  if (
    !canShare &&
    !canMove &&
    !canDelete &&
    !showEditActions &&
    !showSecondScreen
  )
    return null;

  const handleDelete = async () => {
    // Read at click time: nothing else here needs every value in the world.
    const { entryState, fieldValueState } = useWorldEntriesStore.getState();
    const linking = getWorldEntriesLinkingTo(
      entry,
      definitions,
      fieldValueState.valuesByEntry,
      entryState.entries,
    );
    const { confirmed } = await confirm({
      title: t("worlds.entries.delete", "Delete entry"),
      description:
        linking.length === 1
          ? t(
              "worlds.entries.delete-confirmation-linked-once",
              'Delete "{{name}}"? {{name}} is linked from 1 entry: {{entries}}. That link will be removed. This cannot be undone.',
              { name: entry.name, entries: linking[0].name },
            )
          : linking.length
            ? t(
                "worlds.entries.delete-confirmation-linked",
                'Delete "{{name}}"? {{name}} is linked from {{count}} entries: {{entries}}. Those links will be removed. This cannot be undone.',
                {
                  name: entry.name,
                  count: linking.length,
                  entries: linking.map((linked) => linked.name).join(", "),
                },
              )
            : t(
                "worlds.entries.delete-confirmation",
                'Delete "{{name}}"? This cannot be undone.',
                { name: entry.name },
              ),
      confirmationText: t("common.delete", "Delete"),
    });
    if (!confirmed) return;
    setDeleting(true);
    try {
      await deleteEntry(entry.id);
      onDeleted();
    } catch (cause) {
      setDeleting(false);
      onError(cause);
    }
  };

  const moreLabel = t("worlds.entries.actions", "More");
  const visibility = getWorldEntryVisibility(entry.readPermissions);
  const visibilityLabels: Record<WorldEntryVisibility, string> = {
    guides: t("worlds.entries.visibility.guides", "Guides only"),
    everyone: t("worlds.entries.visibility.everyone", "Everyone"),
  };
  const visibilityTitle = t("worlds.entries.visibility.title", "Visible to");
  const setVisibility = (next: WorldEntryVisibility) => {
    if (next === visibility) return;
    updateEntry(entry.id, getWorldEntryVisibilityPermissions(next)).catch(
      onError,
    );
  };
  const visibilityGroup = (
    <MenuRadioGroup
      label={visibilityTitle}
      value={visibility}
      onValueChange={(next) => setVisibility(next as WorldEntryVisibility)}
    >
      {VISIBILITY_OPTIONS.map((option) => (
        <MenuRadioItem key={option} value={option} closeOnClick>
          {visibilityLabels[option]}
        </MenuRadioItem>
      ))}
    </MenuRadioGroup>
  );

  const hasOtherItems =
    showEditActions || showSecondScreen || canMove || canDelete;
  const hasMenu = card || (compact && canShare) || hasOtherItems;
  const actions = (
    <>
      {!inMenu && canShare && (
        <Menu>
          <MenuTrigger
            render={
              <Button
                variant="ghost"
                startIcon={
                  visibility === "guides" ? <LockIcon /> : <UsersThreeIcon />
                }
                aria-label={`${visibilityTitle}: ${visibilityLabels[visibility]}`}
              />
            }
          >
            {visibilityLabels[visibility]}
          </MenuTrigger>
          <MenuContent>{visibilityGroup}</MenuContent>
        </Menu>
      )}
      {showEditActions && !compact && (
        <WorldEntryRollEmptyButton entry={entry} onError={onError} />
      )}
      {hasMenu && (
        <Menu>
          <MenuTrigger
            render={
              <IconButton
                label={
                  card
                    ? t("worlds.entries.actions-named", "{{name}} actions", {
                        name: entry.name,
                      })
                    : moreLabel
                }
                size={card ? "sm" : "md"}
                disabled={deleting}
              >
                {card ? <DotsThreeIcon /> : <DotsThreeVerticalIcon />}
              </IconButton>
            }
          />
          <MenuContent align="end">
            {inMenu && canShare && (
              <>
                {visibilityGroup}
                {hasOtherItems && <MenuSeparator />}
              </>
            )}
            {showEditActions && (
              <>
                {compact && (
                  <WorldEntryRollEmptyMenuItem
                    entry={entry}
                    onError={onError}
                  />
                )}
                <MenuItem
                  icon={<ShapesIcon />}
                  onClick={() => setChoosingIcon(true)}
                >
                  {t("worlds.entries.choose-icon", "Choose icon")}
                </MenuItem>
                <MenuItem
                  icon={<ImageIcon />}
                  disabled={image.busy}
                  onClick={() => image.choose()}
                >
                  {image.hasImage
                    ? t("worlds.entries.change-image", "Change image")
                    : t("worlds.entries.add-image", "Add image")}
                </MenuItem>
                {image.hasImage && (
                  <>
                    <MenuItem
                      icon={<CropIcon />}
                      disabled={image.busy}
                      onClick={() => image.crop()}
                    >
                      {t("worlds.entries.crop-image", "Crop image")}
                    </MenuItem>
                    <MenuItem
                      icon={<ImageBrokenIcon />}
                      disabled={image.busy}
                      onClick={() => image.remove()}
                    >
                      {t("worlds.entries.remove-image", "Remove image")}
                    </MenuItem>
                  </>
                )}
              </>
            )}
            {showSecondScreen && (
              <MenuItem
                icon={<MonitorArrowUpIcon />}
                onClick={() => secondScreen.toggle().catch(onError)}
              >
                {secondScreen.shown
                  ? t(
                      "worlds.entries.second-screen-hide",
                      "Remove from second screen",
                    )
                  : t(
                      "worlds.entries.second-screen-show",
                      "Show on second screen",
                    )}
              </MenuItem>
            )}
            {/* The map goes up on its own; while it is up, this offers to
                take it down. */}
            {showSecondScreen && hasMaps && (
              <MenuItem
                icon={<MapTrifoldIcon />}
                onClick={() => mapSecondScreen.toggle().catch(onError)}
              >
                {mapSecondScreen.shown
                  ? t(
                      "worlds.entries.second-screen-map-hide",
                      "Remove map from second screen",
                    )
                  : t(
                      "worlds.entries.second-screen-map-show",
                      "Show map on second screen",
                    )}
              </MenuItem>
            )}
            {canMove && (
              <MenuItem
                icon={<FolderOpenIcon />}
                onClick={() => setMoving(true)}
              >
                {t("worlds.entries.move-to", "Move to")}
              </MenuItem>
            )}
            {canDelete && (
              <MenuItem
                icon={<TrashIcon />}
                onClick={() => handleDelete().catch(onError)}
              >
                {t("common.delete", "Delete")}
              </MenuItem>
            )}
          </MenuContent>
        </Menu>
      )}
      {showEditActions && image.input}
      {showEditActions && image.dialog}
      {choosingIcon && (
        <WorldIconPickerDialog
          value={entry.icon}
          inherited={inheritedIcon}
          category={category}
          title={t("worlds.entries.choose-icon-title", "Choose entry icon")}
          onSave={(icon) => {
            updateEntry(entry.id, { icon }).catch(onError);
          }}
          onClose={() => setChoosingIcon(false)}
          allowGenerated
          onUploadImage={(file) => {
            const close = () => setChoosingIcon(false);
            if (!file) image.choose(close);
            else if (image.takeFile(file)) close();
          }}
          uploadDisabled={image.busy}
        />
      )}
      {moving && (
        <WorldEntryMoveDialog
          entry={entry}
          categoryName={categoryName}
          onClose={() => setMoving(false)}
        />
      )}
    </>
  );
  if (card) return actions;
  return (
    <HStack gap="0.5" flexShrink={0}>
      {actions}
    </HStack>
  );
}
