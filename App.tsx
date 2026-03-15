import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, TouchableOpacity, useColorScheme } from 'react-native';
import RootNavigator from './src/navigation/RootNavigator';

(TouchableOpacity as any).defaultProps = {
  ...((TouchableOpacity as any).defaultProps || {}),
  activeOpacity: 1,
};
import { usePlayerStore } from './src/store/usePlayerStore';
import * as Font from 'expo-font';
import { Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold
} from '@expo-google-fonts/outfit';
import { Iansui_400Regular } from '@expo-google-fonts/iansui';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const theme = usePlayerStore((state) => state.theme);
  const toggleTheme = usePlayerStore((state) => state.toggleTheme);
  const colorScheme = useColorScheme();

  // Sync system theme changes
  useEffect(() => {
    if (colorScheme && theme !== colorScheme) {
      usePlayerStore.setState({ theme: colorScheme });
    }
  }, [colorScheme]);

  const isDark = theme === 'dark';

  useEffect(() => {
    async function loadFonts() {
      try {
        await Font.loadAsync({
          Inter_400Regular,
          Inter_600SemiBold,
          Inter_700Bold,
          Outfit_400Regular,
          Outfit_500Medium,
          Outfit_600SemiBold,
          Outfit_700Bold,
          Iansui_400Regular,
        });
        setFontsLoaded(true);
      } catch (e) {
        console.warn(e);
      }
    }
    loadFonts();
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <RootNavigator />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
