import { Skeleton } from "ui/components/Skeleton";
import { IconOption } from "ui/game/IconOption";

import type { GeneratedPlanet } from "lib/pixelArt/pixelArtSettings";

import { GeneratedPlanetIcon } from "../pixelArt/GeneratedPlanetIcon";

const SIZE = 48;

export interface WorldIconVariantButtonProps {
  planet: GeneratedPlanet;
  label: string;
  selected: boolean;
  // Whether this planet is the grid's one Tab stop.
  tabStop: boolean;
  /** Shows a placeholder until the whole set is drawn. */
  loading: boolean;
  onSelect: () => void;
}

// One planet in the Space tab's grid of variations.
export function WorldIconVariantButton(props: WorldIconVariantButtonProps) {
  const { planet, label, selected, tabStop, loading, onSelect } = props;
  return (
    <IconOption
      label={label}
      value={String(planet.seed)}
      selected={selected}
      tabIndex={tabStop ? 0 : -1}
      onClick={onSelect}
    >
      {loading ? (
        <Skeleton variant="rect" width={SIZE} height={SIZE} />
      ) : (
        <GeneratedPlanetIcon planet={planet} size={SIZE} fallback={null} />
      )}
    </IconOption>
  );
}
