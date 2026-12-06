// @vitest-environment node
import type { Datasworn } from "@datasworn-community/core";
import { describe, expect, it } from "vitest";

import {
  type DataswornFeaturedItem,
  type FormatFeaturedCaption,
  getFeaturedOracleEntries,
  getOracleCollectionNames,
} from "../featuredOracles";

const oracle = (id: string, name: string) =>
  ({ _id: id, name, type: "oracle_rollable" }) as Datasworn.OracleRollable;

// Two planet types, each with its own Atmosphere and a shared-text
// Settlements table, as Starforged keeps them.
function planet(key: string, name: string) {
  const atmosphere = oracle(`planet/${key}/atmosphere`, "Atmosphere");
  const terminus = oracle(`planet/${key}/settlements/terminus`, "Terminus");
  const settlements = {
    _id: `planet/${key}/settlements`,
    name: "Settlements",
    oracle_type: "table_shared_text",
    contents: { terminus },
  } as unknown as Datasworn.OracleCollection;
  const collection = {
    _id: `planet/${key}`,
    name,
    oracle_type: "tables",
    contents: { atmosphere },
    collections: { settlements },
  } as unknown as Datasworn.OracleCollection;
  return { atmosphere, terminus, settlements, collection };
}

const desert = planet("desert", "Desert World");
const furnace = planet("furnace", "Furnace World");
const family = oracle("names/family", "Family Name");
const names = {
  _id: "names",
  name: "Names",
  oracle_type: "tables",
  contents: { family },
  collections: {},
} as unknown as Datasworn.OracleCollection;

const collectionMap = Object.fromEntries(
  [
    desert.collection,
    desert.settlements,
    furnace.collection,
    furnace.settlements,
    names,
  ].map((collection) => [collection._id, collection]),
);
const rollableMap = Object.fromEntries(
  [
    desert.atmosphere,
    desert.terminus,
    furnace.atmosphere,
    furnace.terminus,
    family,
  ].map((rollable) => [rollable._id, rollable]),
);
const collectionNames = getOracleCollectionNames(collectionMap);
const caption: FormatFeaturedCaption = (collection, name) =>
  [collection, name].filter(Boolean).join(", ") || undefined;

const items: DataswornFeaturedItem[] = [
  {
    key: "atmosphere",
    label: "Atmosphere",
    oracleIds: [desert.atmosphere._id, furnace.atmosphere._id, "missing"],
  },
  { key: "surname", label: "Surname", oracleIds: [family._id] },
  { key: "settlement", label: "Settlement", oracleIds: [desert.terminus._id] },
  { key: "gone", label: "Gone", oracleIds: ["missing"] },
];

const entries = (search = "") =>
  getFeaturedOracleEntries(
    items,
    rollableMap,
    collectionNames,
    search,
    caption,
  );

describe("getFeaturedOracleEntries", () => {
  it("names rows by the item and captions them with where the oracle sits", () => {
    expect(entries()).toEqual([
      {
        type: "group",
        key: "atmosphere",
        label: "Atmosphere",
        oracles: [
          { id: desert.atmosphere._id, name: "Desert World", canRoll: true },
          { id: furnace.atmosphere._id, name: "Furnace World", canRoll: true },
        ],
      },
      {
        type: "oracle",
        key: "surname",
        oracle: {
          id: family._id,
          name: "Surname",
          canRoll: true,
          description: "Names, Family Name",
        },
      },
      {
        type: "oracle",
        key: "settlement",
        oracle: {
          id: desert.terminus._id,
          name: "Settlement",
          canRoll: true,
          description: "Desert World, Terminus",
        },
      },
    ]);
  });

  it("filters by the item's name, then by each version's", () => {
    expect(entries("atmos")[0]).toMatchObject({
      type: "group",
      oracles: [{ name: "Desert World" }, { name: "Furnace World" }],
    });
    expect(entries("furnace")).toEqual([
      expect.objectContaining({
        type: "group",
        oracles: [expect.objectContaining({ name: "Furnace World" })],
      }),
    ]);
    expect(entries("family")).toEqual([
      expect.objectContaining({ key: "surname" }),
    ]);
  });
});
