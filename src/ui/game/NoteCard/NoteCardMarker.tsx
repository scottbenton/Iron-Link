import { Tooltip } from "../../components/Tooltip";
import { VisuallyHidden } from "../../components/VisuallyHidden";
import { Icon, PhosphorIcon } from "../../icons";
import { Box } from "../../primitives";

export interface NoteCardMarkerProps {
  /** The marker's icon, one of the exports of `ui/icons`. */
  icon: PhosphorIcon;
  /**
   * What the marker means, such as who can see the item. It is the tooltip
   * and is read as part of the card link's description.
   */
  label: string;
}

/**
 * A small icon at the end of a note card, beside its menu, with a tooltip
 * saying what it means. Raised above the card's link overlay
 * (`data-card-raised`) so hovering it shows the tooltip.
 */
export function NoteCardMarker(props: NoteCardMarkerProps) {
  const { icon, label } = props;
  return (
    <Tooltip title={label}>
      <Box as="span" display="inline-flex" flex="none" data-card-raised="">
        <Icon icon={icon} color="subtle" size="sm" />
        <VisuallyHidden>{label}</VisuallyHidden>
      </Box>
    </Tooltip>
  );
}
