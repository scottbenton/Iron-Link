import { useTranslation } from "react-i18next";

import { CollapsibleCard } from "ui/components/Collapsible";
import { useHeadingComponent } from "ui/components/HeadingOffset";
import { SecretCard } from "ui/game/SecretCard";
import { LockIcon, NoteIcon } from "ui/icons";
import { Box, Grid, Stack } from "ui/primitives";

import { useWorldEntryCardOpen } from "stores/worldEntryLayout.store";

import { type ResolvedWorldFieldDefinition } from "lib/worldFieldRules";

import { IWorldCategory } from "services/worldCategories.service";
import { IWorldEntry } from "services/worldEntries.service";

import type { WorldNavigation } from "../worldNavigation";
import { WorldEntryField } from "./WorldEntryField";
import { WorldEntryParentHints } from "./WorldEntryParentHints";
import { useResolvedWorldEntryFields } from "./useResolvedWorldEntryFields";
import { isWorldEntryFieldFullRow } from "./worldEntryFieldLayout";
import { hasWorldEntryFieldValue } from "./worldEntryFieldValue";

export interface WorldEntryFieldsProps {
  entry: IWorldEntry;
  category: IWorldCategory;
  // False for viewers and anyone the entry's edit permissions exclude; every
  // field then renders read-only.
  canEdit: boolean;
  // Whether Guide-only fields get a card of their own; see useWorldIsGuided.
  guided: boolean;
  navigation: WorldNavigation;
}

// The entry's fields in their configured order, each with the visibility,
// label and help text its rules give it for this entry and its ancestors.
// They fill a grid of up to three columns, as wide as the page allows. Every
// field takes one column, whatever its kind or number of values, except a Text
// field set to Full width, which takes a whole row.
// A field a rule hides keeps its value. Read-only, empty fields are left out.
// Fields sit in a Details panel. Guide-only fields are hidden from everyone
// else, and in a guided world they get a dashed Guide only card of their own.
// Editors also see a note above them for any field that cannot roll until the
// entry sits under the right parent. Whether Details and Guide only are open
// is kept for each entry, on this device.
export function WorldEntryFields({
  entry,
  canEdit,
  guided,
  navigation,
}: WorldEntryFieldsProps) {
  const { t } = useTranslation();
  const {
    fields: resolved,
    values,
    entries,
    isGuide,
    parentRequirements,
  } = useResolvedWorldEntryFields(entry);
  const fields = resolved.filter(
    (field) =>
      canEdit || hasWorldEntryFieldValue(field, values[field.id], entries),
  );
  const marked = guided && isGuide;
  const sharedFields = marked
    ? fields.filter((field) => !field.gmOnly)
    : fields;
  const guideFields = marked ? fields.filter((field) => field.gmOnly) : [];

  const heading = useHeadingComponent(2);
  const [detailsOpen, setDetailsOpen] = useWorldEntryCardOpen(
    entry.id,
    "details",
  );
  const [guideOnlyOpen, setGuideOnlyOpen] = useWorldEntryCardOpen(
    entry.id,
    "guideOnly",
  );

  const renderField = (field: ResolvedWorldFieldDefinition) => (
    <Box
      // Keyed by entry too, so typing never carries over to another entry.
      key={`${entry.id}-${field.id}`}
      minWidth={0}
      gridColumn={isWorldEntryFieldFullRow(field) ? "1 / -1" : undefined}
    >
      <WorldEntryField
        entry={entry}
        field={field}
        value={values[field.id]}
        canEdit={canEdit}
        navigation={navigation}
      />
    </Box>
  );
  // As many columns as fit at 200px, but never more than three. Fields sit
  // well apart, much further than each value from its own label, so every
  // label reads with the value under it.
  const renderGrid = (groupFields: ResolvedWorldFieldDefinition[]) => (
    <Grid
      gridTemplateColumns="repeat(auto-fill, minmax(max(min(100%, 200px), calc((100% - 3rem) / 3)), 1fr))"
      columnGap="6"
      rowGap="5"
    >
      {groupFields.map(renderField)}
    </Grid>
  );

  if (sharedFields.length === 0 && guideFields.length === 0) return null;
  return (
    <Stack
      as="section"
      gap="4"
      aria-label={t("worlds.entries.fields", "{{name}} fields", {
        name: entry.name,
      })}
    >
      {canEdit && <WorldEntryParentHints hints={parentRequirements} />}
      {sharedFields.length > 0 && (
        <CollapsibleCard
          label={t("worlds.entries.details", "Details")}
          icon={<NoteIcon weight="bold" />}
          headingAs={heading}
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
        >
          {renderGrid(sharedFields)}
        </CollapsibleCard>
      )}
      {guideFields.length > 0 && (
        <SecretCard
          collapsible
          label={t("worlds.entries.guide-only", "Guide only")}
          note={t(
            "worlds.entries.guide-only-description",
            "Players never see these",
          )}
          icon={<LockIcon weight="bold" aria-hidden />}
          headingAs={heading}
          open={guideOnlyOpen}
          onOpenChange={setGuideOnlyOpen}
        >
          {renderGrid(guideFields)}
        </SecretCard>
      )}
    </Stack>
  );
}
