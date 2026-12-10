import { useTranslation } from "react-i18next";

import { SAMPLE_MAP_PLACE_CELLS, SampleMapPlace } from "./sampleMapData";

/** The named places on the sample map. */
export function useSampleMapPlaces(): SampleMapPlace[] {
  const { t } = useTranslation();
  return [
    {
      name: t("home.map.hollowmere", "Hollowmere"),
      kind: "settlement",
      cell: SAMPLE_MAP_PLACE_CELLS.hollowmere,
    },
    {
      name: t("home.map.greywatch", "Greywatch"),
      kind: "hold",
      cell: SAMPLE_MAP_PLACE_CELLS.greywatch,
    },
    {
      name: t("home.map.saltmarsh-landing", "Saltmarsh Landing"),
      kind: "harbour",
      cell: SAMPLE_MAP_PLACE_CELLS.landing,
    },
    {
      name: t("home.map.thornwood", "Thornwood"),
      kind: "wood",
      cell: SAMPLE_MAP_PLACE_CELLS.thornwood,
    },
    {
      name: t("home.map.iron-pillar", "The Iron Pillar"),
      kind: "landmark",
      cell: SAMPLE_MAP_PLACE_CELLS.pillar,
    },
    {
      name: t("home.map.last-camp", "Caravan's Last Camp"),
      kind: "camp",
      cell: SAMPLE_MAP_PLACE_CELLS.camp,
    },
  ];
}
