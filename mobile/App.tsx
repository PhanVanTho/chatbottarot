import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Lora_600SemiBold, Lora_700Bold } from '@expo-google-fonts/lora';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AudioProvider } from './src/contexts/AudioContext';
import { AuthProvider } from './src/contexts/AuthContext';
import { LanguageProvider } from './src/contexts/LanguageContext';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { SerifFontProvider } from './src/theme/colors';
import { AppNavigator } from './src/navigation/AppNavigator';

const RootContent: React.FC = () => {
  const { isDark } = useTheme();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AppNavigator />
    </>
  );
};

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Lora_600SemiBold,
    Lora_700Bold,
  });

  const isSerifReady = Boolean(fontsLoaded && !fontError);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <SerifFontProvider ready={isSerifReady}>
          <ThemeProvider>
            <LanguageProvider>
              <AudioProvider>
                <AuthProvider>
                  <RootContent />
                </AuthProvider>
              </AudioProvider>
            </LanguageProvider>
          </ThemeProvider>
        </SerifFontProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
