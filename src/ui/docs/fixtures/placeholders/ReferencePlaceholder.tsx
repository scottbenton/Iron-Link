/**
 * A placeholder for the layout stories, enough to show how a column holds
 * real content. Story-only.
 */
import { Box, Stack } from "ui/primitives";

import { Text } from "../../../components/Text";
import { sampleMoves } from "../datasworn";
import { cardStyles } from "./placeholderStyles";

const moves = [
  sampleMoves.faceDanger,
  sampleMoves.gatherInformation,
  sampleMoves.strike,
  sampleMoves.payThePrice,
];

/** A short list of moves, standing in for the reference. */
export function ReferencePlaceholder() {
  return (
    <Stack gap="2" padding="4">
      {moves.map((move) => (
        <Box key={move._id ?? move.name} className={cardStyles}>
          <Text variant="label" as="p">
            {move.name}
          </Text>
          <Text variant="bodySm" color="muted">
            {move.trigger?.text}
          </Text>
        </Box>
      ))}
    </Stack>
  );
}
