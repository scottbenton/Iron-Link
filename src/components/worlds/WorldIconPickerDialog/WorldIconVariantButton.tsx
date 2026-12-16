import { Skeleton } from "ui/components/Skeleton";
import { IconOption } from "ui/game/IconOption";

import type { GeneratedPlanet } from "lib/pixelArt/pixelArtSettings";

import { GeneratedPlanetIcon } from "../pixelArt/GeneratedPlanetIcon";

const SIZE = 48;

export interface WorldIconVariantButtonProps {
  planet: GeneratedPlanet;
  label: string;
  selected: boolean;
  /** Shows a placeholder until the whole set is drawn. */
  loading: boolean;
  onSelect: () => void;
}

// One planet in the Generate tab's grid of variations.
export function WorldIconVariantButton(props: WorldIconVariantButtonProps) {
  const { planet, label, selected, loading, onSelect } = props;
  return (
    <IconOption label={label} selected={selected} onClick={onSelect}>
      {loading ? (
        <Skeleton variant="rect" width={SIZE} height={SIZE} />
      ) : (
        <GeneratedPlanetIcon planet={planet} size={SIZE} fallback={null} />
      )}
    </IconOption>
  );
}
