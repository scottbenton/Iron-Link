import { ImpactGroup } from "ui/game/ImpactsChecklist";
import { ImpactsSummary } from "ui/game/ImpactsSummary";
import { capitalize } from "ui/game/shared";
import { SectionHeadingProps } from "ui/layout";

import { useImpactRules } from "stores/dataswornTree.store";
import {
  useGameCharacter,
  useGameCharactersStore,
} from "stores/gameCharacters.store";

import { useCanEditCharacter } from "../../hooks/useCanEditCharacter";
import { useCharacterId } from "../../hooks/useCharacterId";
import { useImpactsWording } from "../../hooks/useImpactsWording";

export interface ImpactsSectionProps {
  /** `plain` for the character column; Sheet First's tab keeps the band. */
  headingVariant?: SectionHeadingProps["variant"];
}

export function ImpactsSection(props: ImpactsSectionProps) {
  const { headingVariant } = props;
  const characterId = useCharacterId();
  const canEditCharacter = useCanEditCharacter();
  const wording = useImpactsWording();

  const impacts = useGameCharacter((character) => character?.debilities ?? {});
  const { impactCategories } = useImpactRules();
  const updateImpactValue = useGameCharactersStore(
    (store) => store.updateCharacterImpactValue,
  );

  const groups: ImpactGroup[] = Object.entries(impactCategories).map(
    ([key, category]) => ({
      key,
      label: capitalize(category.label),
      impacts: Object.entries(category.contents).map(([impactKey, rule]) => ({
        key: impactKey,
        label: capitalize(rule.label),
      })),
    }),
  );

  return (
    <section>
      <ImpactsSummary
        groups={groups}
        value={impacts}
        wording={wording}
        headingVariant={headingVariant}
        headingAs="h3"
        onImpactChange={
          canEditCharacter && characterId
            ? (key, marked) => updateImpactValue(characterId, key, marked)
            : undefined
        }
      />
    </section>
  );
}
