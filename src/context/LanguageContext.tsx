"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { en, Translation } from "@/locales/en";
import { ru } from "@/locales/ru";
import { uz } from "@/locales/uz";

type LanguageType = "en" | "ru" | "uz";

interface LanguageContextProps {
  language: LanguageType;
  t: Translation;
  setLanguage: (lang: LanguageType) => void;
}

const translations: Record<LanguageType, Translation> = { en, ru, uz };

const LanguageContext = createContext<LanguageContextProps | undefined>(
  undefined,
);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<LanguageType>("ru");

  useEffect(() => {
    const savedLang = localStorage.getItem("language") as LanguageType;
    if (
      savedLang &&
      (savedLang === "en" || savedLang === "ru" || savedLang === "uz")
    ) {
      setLanguageState(savedLang);
    }
  }, []);

  const setLanguage = (lang: LanguageType) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  const t = translations[language];

  return (
    <LanguageContext.Provider value={{ language, t, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
