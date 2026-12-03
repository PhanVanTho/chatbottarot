import AsyncStorage from '@react-native-async-storage/async-storage';
import { ByokProvider, LanguageCode, ThemeMode } from '../types';

const TOKEN_KEY = 'tarot_token';
const THEME_KEY = 'tarot_theme';
const LANG_KEY = 'tarot_lang';
const BYOK_PROVIDER_KEY = 'tarot_byok_provider';
const BYOK_API_KEY = 'tarot_byok_api_key';
const AUDIO_ENABLED_KEY = 'tarot_audio_enabled';

export const AppStorage = {
  async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  async setToken(token: string): Promise<void> {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  },

  async removeToken(): Promise<void> {
    await AsyncStorage.removeItem(TOKEN_KEY);
  },

  async getTheme(): Promise<ThemeMode> {
    try {
      const val = await AsyncStorage.getItem(THEME_KEY);
      return val === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  },

  async setTheme(theme: ThemeMode): Promise<void> {
    await AsyncStorage.setItem(THEME_KEY, theme);
  },

  async getLanguage(): Promise<LanguageCode> {
    try {
      const val = await AsyncStorage.getItem(LANG_KEY);
      return val === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  },

  async setLanguage(lang: LanguageCode): Promise<void> {
    await AsyncStorage.setItem(LANG_KEY, lang);
  },

  async getByokConfig(): Promise<{ provider: ByokProvider; apiKey: string }> {
    try {
      const [provider, apiKey] = await AsyncStorage.multiGet([BYOK_PROVIDER_KEY, BYOK_API_KEY]);
      return {
        provider: provider?.[1] === 'openai' ? 'openai' : 'gemini',
        apiKey: apiKey?.[1] || '',
      };
    } catch {
      return { provider: 'gemini', apiKey: '' };
    }
  },

  async setByokConfig(provider: ByokProvider, apiKey: string): Promise<void> {
    await AsyncStorage.multiSet([
      [BYOK_PROVIDER_KEY, provider],
      [BYOK_API_KEY, apiKey],
    ]);
  },

  async getAudioEnabled(): Promise<boolean> {
    try {
      const val = await AsyncStorage.getItem(AUDIO_ENABLED_KEY);
      return val === 'true';
    } catch {
      return false;
    }
  },

  async setAudioEnabled(enabled: boolean): Promise<void> {
    await AsyncStorage.setItem(AUDIO_ENABLED_KEY, enabled ? 'true' : 'false');
  },
};
