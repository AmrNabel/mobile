import { useColorScheme } from 'react-native';
import { colors } from '../constants/theme';

export function useTheme() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = isDark ? colors.dark : colors.light;
  return { isDark, theme, colors };
}
