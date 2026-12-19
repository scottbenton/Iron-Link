import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { HStack, Stack } from "../../../primitives";
import { Text } from "../../Text";
import { SortableHandle } from "../SortableHandle";
import { SortableList } from "../SortableList";
import { useSortableItem } from "../useSortableItem";

const meta = {
  title: "Components/SortableList",
  component: SortableList,
  parameters: { layout: "centered" },
} satisfies Meta<typeof SortableList>;

export default meta;
type Story = StoryObj<typeof meta>;

const vows: Record<string, string> = {
  keep: "Reclaim the Broken Keep",
  oath: "Avenge my sister",
  map: "Chart the Havens",
  ring: "Recover the iron ring",
};

function VowRow(props: { id: string }) {
  const item = useSortableItem({ id: props.id });
  return (
    <HStack
      ref={item.setNodeRef}
      style={item.style}
      gap="2"
      padding="2"
      borderRadius="md"
      bg="bg.surface"
      borderWidth="1px"
      borderColor="border.default"
    >
      <SortableHandle item={item} label={`Move ${vows[props.id]}`} />
      <Text>{vows[props.id]}</Text>
    </HStack>
  );
}

function VowList() {
  const [ids, setIds] = useState(Object.keys(vows));
  return (
    <SortableList
      ids={ids}
      getName={(id) => vows[id]}
      onMove={(id, toIndex) =>
        setIds((current) => {
          const next = current.filter((other) => other !== id);
          next.splice(toIndex, 0, id);
          return next;
        })
      }
    >
      <Stack gap="2" width="320px">
        {ids.map((id) => (
          <VowRow key={id} id={id} />
        ))}
      </Stack>
    </SortableList>
  );
}

/**
 * Drag a handle, or Space and the arrow keys; click, tap or press Enter on
 * it for the Move menu.
 */
export const Vows: Story = {
  args: { ids: [], getName: () => "", onMove: () => {}, children: null },
  render: () => <VowList />,
};
