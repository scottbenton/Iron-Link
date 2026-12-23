import i18next from "i18next";
import { initReactI18next } from "react-i18next";

// English is written into every t() call as its default, and
// `npm run extract:i18n` copies those defaults into locales/en. The English
// catalog is deliberately not loaded: it would only repeat the defaults, and a
// default edited without re-running extraction would keep showing the old
// text. A second language adds its catalog here.
const resources = {
  en: {},
};

i18next.use(initReactI18next).init({
  resources,
  lng: "en",
  // Keys are flat ("game.log" and "game.log.title" are both strings), to
  // match the catalog the parser writes.
  keySeparator: false,
  nsSeparator: false,
  interpolation: {
    escapeValue: false,
  },
});

export const i18n = i18next;
