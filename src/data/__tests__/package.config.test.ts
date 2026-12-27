// @vitest-environment node
import { expect, it } from "vitest";

import { includedExpansions } from "../package.config";

it("requires the expansions each installed package requires", async () => {
  const configs = Object.values(includedExpansions).flatMap(Object.values);
  await Promise.all(
    configs.map(async (config) => {
      const { expansion_dependencies } = await config.load();
      expect(config.requires, config.id).toEqual(
        expansion_dependencies?.required,
      );
    }),
  );
}, 30000);
