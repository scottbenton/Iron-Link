// `npm run extract:i18n` writes the translation catalog from the code: every
// t() call's key and its inline English default. The Translations workflow
// runs it after each merge and commits the result. `npm run check:i18n` fails
// when two calls give one key different English text. Interpolation values
// can't share a name with a t() option (key, ns, context, lng, defaultValue),
// or the parser silently drops the string: "Key set to {{keyName}}", not
// "{{key}}".
export default {
  // Test and story strings never reach a person, so they stay out of the
  // catalog translators work from.
  input: [
    "src/**/*.{ts,tsx}",
    "!src/**/__tests__/**",
    "!src/**/*.test.{ts,tsx}",
    "!src/**/*.stories.{ts,tsx}",
  ],
  output: "src/i18n/locales/$LOCALE/$NAMESPACE.json",
  locales: ["en"],
  // English is always rewritten from the code, so editing a default and
  // running extraction updates the catalog rather than keeping the old text.
  resetDefaultValueLocale: "en",
  // Flat keys: "game.log" and "game.log.title" can both be strings, which a
  // nested catalog can't hold.
  keySeparator: false,
  namespaceSeparator: false,
  createOldCatalogs: false,
  keepRemoved: false,
  sort: true,
  indentation: 2,
  lineEnding: "lf",
};
