import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AppLanguage = 'kn-IN' | 'en-IN' | 'hi-IN';

export interface LanguageOption {
  code: AppLanguage;
  name: string;
  nativeName: string;
  flag: string;
  badge: string;
  description: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'kn-IN',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    flag: '🌾',
    badge: 'ಕರ್ನಾಟಕ',
    description: 'ಕರ್ನಾಟಕದ ರೈತರಿಗಾಗಿ ಸಂಪೂರ್ಣ ಧ್ವನಿ ಮತ್ತು ಲಿಖಿತ ಸೇವೆಗಳು'
  },
  {
    code: 'en-IN',
    name: 'English',
    nativeName: 'English',
    flag: '🌐',
    badge: 'Official / All-India',
    description: 'Standard English interface, APMC records & legal certificates'
  },
  {
    code: 'hi-IN',
    name: 'Hindi',
    nativeName: 'हिंदी',
    flag: '🇮🇳',
    badge: 'राष्ट्रीय',
    description: 'संपूर्ण भारत कृषि योजनाएं, मौसम और मंडी सहायता'
  }
];

interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => Promise<void>;
  isKannada: boolean;
  isEnglish: boolean;
  isHindi: boolean;
  languageLabel: string;
  languageOptions: LanguageOption[];
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'kn-IN',
  setLanguage: async () => {},
  isKannada: true,
  isEnglish: false,
  isHindi: false,
  languageLabel: 'ಕನ್ನಡ',
  languageOptions: LANGUAGE_OPTIONS,
});

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguageState] = useState<AppLanguage>('kn-IN');

  useEffect(() => {
    AsyncStorage.getItem('preferred_language').then((saved) => {
      if (saved && (saved === 'kn-IN' || saved === 'en-IN' || saved === 'hi-IN')) {
        setLanguageState(saved as AppLanguage);
      } else {
        // Also check @gramsetu_language fallback
        AsyncStorage.getItem('@gramsetu_language').then((alt) => {
          if (alt && (alt === 'kn-IN' || alt === 'en-IN' || alt === 'hi-IN')) {
            setLanguageState(alt as AppLanguage);
          }
        });
      }
    });
  }, []);

  const setLanguage = async (newLang: AppLanguage) => {
    setLanguageState(newLang);
    try {
      await AsyncStorage.setItem('preferred_language', newLang);
      await AsyncStorage.setItem('@gramsetu_language', newLang);
    } catch (e) {
      console.warn('Failed to persist language choice:', e);
    }
  };

  const currentOption = LANGUAGE_OPTIONS.find(o => o.code === language) || LANGUAGE_OPTIONS[0];

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        isKannada: language === 'kn-IN',
        isEnglish: language === 'en-IN',
        isHindi: language === 'hi-IN',
        languageLabel: currentOption.nativeName,
        languageOptions: LANGUAGE_OPTIONS,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
