import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "pl" | "en";

const STORAGE_KEY = "italica_lang";

interface LanguageContextValue {
  lang: Lang;
  toggleLang: () => void;
  t: <T>(pl: T, en: T) => T;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

// Storage can throw, e.g. when the browser blocks site data.
const loadLang = (): Lang => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "pl";
  } catch {
    return "pl";
  }
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLang] = useState<Lang>(loadLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // The choice then lasts only until the page is reloaded.
    }
  }, [lang]);

  const toggleLang = () => setLang(prev => (prev === "pl" ? "en" : "pl"));
  const t = <T,>(pl: T, en: T) => (lang === "pl" ? pl : en);

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
};
