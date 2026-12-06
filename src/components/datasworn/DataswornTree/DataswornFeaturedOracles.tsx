import { useId } from "react";

import { useHeadingComponent } from "ui/components/HeadingOffset";
import { Text } from "ui/components/Text";
import { Stack } from "ui/primitives";

import { DataswornFeaturedOracleGroup } from "./DataswornFeaturedOracleGroup";
import {
  RenderOracleRow,
  useDataswornTreeContext,
} from "./dataswornTreeContext";
import { FeaturedOracleEntry } from "./featuredOracles";

export interface DataswornFeaturedOraclesProps {
  title: string;
  entries: FeaturedOracleEntry[];
  renderOracle: RenderOracleRow;
}

// The oracles listed first in a list of oracles, under their own heading,
// each under the name of what rolls it.
export function DataswornFeaturedOracles(props: DataswornFeaturedOraclesProps) {
  const { title, entries, renderOracle } = props;
  const { selectedId } = useDataswornTreeContext();
  const headingId = useId();
  const Heading = useHeadingComponent(3);

  return (
    <Stack gap="1">
      <Text
        id={headingId}
        variant="eyebrow"
        color="muted"
        as={Heading}
        css={{ paddingInline: "3", paddingBlockStart: "2" }}
      >
        {title}
      </Text>
      <Stack
        as="ul"
        gap="0"
        aria-labelledby={headingId}
        listStyle="none"
        margin="0"
        padding="0"
      >
        {entries.map((entry) =>
          entry.type === "oracle" ? (
            <li key={entry.key}>
              {renderOracle(entry.oracle, {
                current: selectedId === entry.oracle.id,
              })}
            </li>
          ) : (
            <DataswornFeaturedOracleGroup
              key={entry.key}
              groupKey={entry.key}
              label={entry.label}
              oracles={entry.oracles}
              renderOracle={renderOracle}
            />
          ),
        )}
      </Stack>
    </Stack>
  );
}
