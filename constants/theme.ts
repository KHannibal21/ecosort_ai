/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#00B894';
const tintColorDark = '#00B894';

export const Colors = {
  light: {
    text: '#1A202C',
    textSecondary: '#4A5568',
    background: '#F0F7FF',
    backgroundSecondary: '#FFFFFF',
    tint: tintColorLight,
    tabIconDefault: '#718096',
    tabIconSelected: tintColorLight,
    border: '#CBD5E0',
    card: '#FFFFFF',
    primary: '#00B894',
    primaryLight: '#55EFC4',
    primaryDark: '#00A085',
    accent: '#0984E3',
    success: '#00B894',
    warning: '#FDCB6E',
    danger: '#FF7675',
  },
  dark: {
    text: '#E6F1FF',
    textSecondary: '#8BB4FF',
    background: '#0A1929',
    backgroundSecondary: '#132F4C',
    tint: tintColorDark,
    tabIconDefault: '#8BB4FF',
    tabIconSelected: tintColorDark,
    border: '#1E4976',
    card: '#132F4C',
    primary: '#00B894',
    primaryLight: '#55EFC4',
    primaryDark: '#00A085',
    accent: '#0984E3',
    success: '#00B894',
    warning: '#FDCB6E',
    danger: '#FF7675',
  },
};

export const getColors = (colorScheme: 'light' | 'dark' | null | undefined) => {
  return colorScheme === 'dark' ? Colors.dark : Colors.light;
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
