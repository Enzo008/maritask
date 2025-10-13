/**
 * i18n Configuration
 * Internationalization setup with i18next
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translations
import enCommon from './locales/en/common.json';
import enErrors from './locales/en/errors.json';
import enSettings from './locales/en/settings.json';
import enTasks from './locales/en/tasks.json';

import esCommon from './locales/es/common.json';
import esErrors from './locales/es/errors.json';
import esSettings from './locales/es/settings.json';
import esTasks from './locales/es/tasks.json';

const LANGUAGE_KEY = 'user-language';

// Get saved language or device language
const getInitialLanguage = async (): Promise<string> => {
  try {
    const savedLang = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (savedLang) {
      return savedLang;
    }
    
    // Get device language
    const deviceLanguage = Localization.getLocales()[0]?.languageCode || 'en';
    // Support only en and es
    return deviceLanguage === 'es' ? 'es' : 'en';
  } catch (error) {
    console.error('Error getting initial language:', error);
    return 'en';
  }
};

// Configure i18next
i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v4', // React Native compatibility
    resources: {
      en: {
        common: enCommon,
        tasks: enTasks,
        settings: enSettings,
        errors: enErrors,
      },
      es: {
        common: esCommon,
        tasks: esTasks,
        settings: esSettings,
        errors: esErrors,
      },
    },
    lng: 'en', // Will be updated after async load
    fallbackLng: 'en',
    defaultNS: 'common',
    interpolation: {
      escapeValue: false, // React already escapes
    },
    react: {
      useSuspense: false, // Important for React Native
    },
  });

// Load saved language asynchronously
getInitialLanguage().then((lng) => {
  i18n.changeLanguage(lng);
  console.log('i18n initialized with language:', lng);
});

// Save language when it changes
i18n.on('languageChanged', async (lng) => {
  try {
    await AsyncStorage.setItem(LANGUAGE_KEY, lng);
    console.log('Language changed to:', lng);
  } catch (error) {
    console.error('Error saving language:', error);
  }
});

export default i18n;
