import { Tooltip } from "../../components/Tooltip";
import { Icon, PhosphorIcon } from "../../icons";
import { Box } from "../../primitives";

export interface NoteCardMarkerProps {
  /** The marker's icon, one of the exports of `ui/icons`. */
  icon: PhosphorIcon;
  /**
   * What the marker means, such as who can see the item. It is the tooltip
   * and the icon's name, so it is read as part of the card's link.
   */
  label: string;
}

/**
 * A small icon after a note card's title, with a tooltip saying what it
 * means. Raised above the card's link overlay (`data-card-raised`) so
 * hovering it shows the tooltip; it sits inside the link, so a click still
 * opens the item.
 */
export function NoteCardMarker(props: NoteCardMarkerProps) {
  const { icon, label } = props;
  return (
    <Tooltip title={label}>
      <Box as="span" display="inline-flex" flex="none" data-card-raised="">
        <Icon icon={icon} label={label} color="subtle" size="sm" />
      </Box>
    </Tooltip>
  );
}
