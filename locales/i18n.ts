import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';
import es from './es.json';
import fr from './fr.json';

const LANGUAGE_KEY = '@cleanpro_language';

export const resources = {
  en: { translation: en },
  fr: { translation: fr },
  es: { translation: es },
};

export const supportedLanguages = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
];

// Get stored language or device language
const getInitialLanguage = async (): Promise<string> => {
  try {
    const storedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (storedLanguage && Object.keys(resources).includes(storedLanguage)) {
      return storedLanguage;
    }
  } catch (error) {
    console.error('Error getting stored language:', error);
  }
  
  // Get device language
  const deviceLanguage = Localization.getLocales()[0]?.languageCode || 'en';
  return Object.keys(resources).includes(deviceLanguage) ? deviceLanguage : 'en';
};

// Initialize i18n
const initI18n = async () => {
  const language = await getInitialLanguage();
  
  await i18n
    .use(initReactI18next)
    .init({
      resources,
      lng: language,
      fallbackLng: 'en',
      interpolation: {
        escapeValue: false,
      },
      react: {
        useSuspense: false,
      },
    });
  
  return i18n;
};

// Change language and persist
export const changeLanguage = async (languageCode: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(LANGUAGE_KEY, languageCode);
    await i18n.changeLanguage(languageCode);
  } catch (error) {
    console.error('Error changing language:', error);
    throw error;
  }
};

// Get current language
export const getCurrentLanguage = (): string => {
  return i18n.language || 'en';
};

export { initI18n };
export default i18n;
