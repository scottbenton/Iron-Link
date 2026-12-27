// @vitest-environment node
import { expect, it } from "vitest";

import { getOrderedPackageConfigs } from "../package.config";
import { packageDependencies } from "../packageDependencies";

it("matches the installed packages (else run npm run generate:package-dependencies)", async () => {
  const packages = await Promise.all(
    getOrderedPackageConfigs().map((config) => config.load()),
  );
  for (const rulesPackage of packages) {
    expect(packageDependencies[rulesPackage._id], rulesPackage._id).toEqual(
      rulesPackage.expansion_dependencies,
    );
  }
}, 30000);
