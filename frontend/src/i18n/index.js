import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import en from "./locales/en.json";
import hi from "./locales/hi.json";
import ta from "./locales/ta.json";
import te from "./locales/te.json";
import pa from "./locales/pa.json";
import bn from "./locales/bn.json";
import gu from "./locales/gu.json";
import kn from "./locales/kn.json";

// Feature 2: Multilingual Support (English, Hindi, Tamil, Telugu, Punjabi,
// Bengali, Gujarati, Kannada) - Language switching happens instantly with no
// page refresh because react-i18next re-renders every component using
// useTranslation() when the active language changes.
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      ta: { translation: ta },
      te: { translation: te },
      pa: { translation: pa },
      bn: { translation: bn },
      gu: { translation: gu },
      kn: { translation: kn },
    },
    fallbackLng: "en",
    supportedLngs: ["en", "hi", "ta", "te", "pa", "bn", "gu", "kn"],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "gk_language",
    },
  });

export default i18n;
