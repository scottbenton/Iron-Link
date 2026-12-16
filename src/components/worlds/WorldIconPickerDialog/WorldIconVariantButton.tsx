import { IconOption } from "ui/game/IconOption";

import type { GeneratedPlanet } from "lib/pixelArt/pixelArtSettings";

import { GeneratedPlanetIcon } from "../pixelArt/GeneratedPlanetIcon";

export interface WorldIconVariantButtonProps {
  planet: GeneratedPlanet;
  label: string;
  selected: boolean;
  onSelect: () => void;
}

// One planet in the Generate tab's grid of variations.
export function WorldIconVariantButton(props: WorldIconVariantButtonProps) {
  const { planet, label, selected, onSelect } = props;
  return (
    <IconOption label={label} selected={selected} onClick={onSelect}>
      <GeneratedPlanetIcon planet={planet} size={48} fallback={null} />
    </IconOption>
  );
}
