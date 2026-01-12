import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import httpApi from 'i18next-http-backend';

// 🔥 حدد اللغة قبل init
// 🔥 حدد اللغة قبل init
const urlLang = new URL(window.location.href).searchParams.get("lang");
const storedLang = localStorage.getItem("lang");
const resumeLang = localStorage.getItem("resumeLang");
const path = window.location.pathname;

const isBuildRoute =
  path.includes('/build-resume/choose-temp') ||
  path.includes('/build-resume/select-resume') ||
  path.includes('/build-resume/fill-data') ||
  path.includes('/build-resume/add-educ') ||
  path.includes('/build-resume/work-history') ||
  path.includes('/build-resume/add-skills') ||
  path.includes('/build-resume/add-links') ||
  path.includes('/build-resume/pdf-download') ||
  path.includes('/build-resume/temps');

// Priority logic: for build routes, use resumeLang (even if query param exists)
let initialLang = urlLang || storedLang || "ar";

if (isBuildRoute && resumeLang) {
  initialLang = resumeLang;
}

// 🔥 FIX: Apply changes IMMEDIATELY to prevent flash
document.documentElement.lang = initialLang;
document.documentElement.dir = initialLang === "ar" ? "rtl" : "ltr";
document.body.classList.remove("en", "ar", "fr"); // Clean previous classes
document.body.classList.add(initialLang);

i18n
  .use(httpApi)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    lng: initialLang,
    fallbackLng: "ar",
    debug: false,
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['querystring', 'localStorage', 'cookie', 'navigator'],
      lookupQuerystring: 'lang',
      caches: [],
    },
    backend: {
      loadPath: '/locales/{{lng}}/translation.json',
    },
    react: {
      useSuspense: true,
    },
  });

export default i18n;
