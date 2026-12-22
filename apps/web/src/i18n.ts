import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { en } from "./en";

// The texts are bundled, so this is ready as soon as it is imported.
void i18n.use(initReactI18next).init({
  lng: "en",
  resources: { en: { translation: en } },
  // React already escapes what it renders.
  interpolation: { escapeValue: false },
  initAsync: false,
});

export default i18n;
