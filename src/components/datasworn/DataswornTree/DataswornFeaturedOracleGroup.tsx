import { Fragment } from "react";
import { useTranslation } from "react-i18next";

import { ReferenceCategory } from "ui/game/ReferenceCategory";

import {
  DataswornOracleRowItem,
  RenderOracleRow,
  useDataswornTreeContext,
} from "./dataswornTreeContext";
import { useCategoryOpenState } from "./useCategoryOpenState";

export interface DataswornFeaturedOracleGroupProps {
  groupKey: string;
  label: string;
  oracles: DataswornOracleRowItem[];
  renderOracle: RenderOracleRow;
}

// A featured item that rolls one of several oracles, such as a field whose
// rules pick a table per planet type: a row that opens to list each version.
export function DataswornFeaturedOracleGroup(
  props: DataswornFeaturedOracleGroupProps,
) {
  const { groupKey, label, oracles, renderOracle } = props;
  const { t } = useTranslation();
  const { selectedId } = useDataswornTreeContext();
  const [isOpen, setIsOpen] = useCategoryOpenState(`featured:${groupKey}`);

  return (
    <ReferenceCategory
      as="li"
      nested
      headingLevel={4}
      title={label}
      count={oracles.length}
      countLabel={(count) =>
        t("datasworn.tree.featured-version-count", "{{count}} versions", {
          count,
          defaultValue_one: "1 version",
        })
      }
      open={isOpen}
      onOpenChange={setIsOpen}
    >
      {oracles.map((oracle) => (
        <Fragment key={oracle.id}>
          {renderOracle(oracle, { current: selectedId === oracle.id })}
        </Fragment>
      ))}
    </ReferenceCategory>
  );
}
