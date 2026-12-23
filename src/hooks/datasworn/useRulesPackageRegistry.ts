import {
  RulesPackageRegistry,
  bundledRulesPackageRegistry,
} from "data/rulesPackageRegistry";

/**
 * The rules packages this client can load. Only bundled packages exist
 * today; homebrew from the database would join them here, reporting
 * `loaded: false` until it arrives.
 */
export function useRulesPackageRegistry(): RulesPackageRegistry {
  return bundledRulesPackageRegistry;
}
