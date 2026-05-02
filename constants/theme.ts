export const Colors = {
  primary: '#7C3AED',
  teal: '#0D9488',
  amber: '#D97706',
  gray: '#6B7280',
  coral: '#F87171',
  green: '#22C55E',

  background: { light: '#FFFFFF', dark: '#0F172A' },
  surface:    { light: '#F8FAFC', dark: '#1E293B' },
  text: {
    primary:   '#0F172A',
    secondary: '#64748B',
    light:     '#F8FAFC',
  },
  border: '#E2E8F0',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const Typography = {
  heading:    { fontSize: 24, fontWeight: '700' as const },
  subheading: { fontSize: 18, fontWeight: '600' as const },
  body:       { fontSize: 16, fontWeight: '400' as const },
  caption:    { fontSize: 12, fontWeight: '400' as const },
};

// Flat resolved color set — use this in components instead of Colors directly.
// All values are plain strings so they can be used in inline styles at render time.
export interface ThemeColors {
  primary: string;
  teal: string;
  amber: string;
  gray: string;
  coral: string;
  green: string;
  background: string;
  surface: string;
  card: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
}

export function getThemeColors(isDark: boolean): ThemeColors {
  return {
    primary: '#7C3AED',
    teal:    '#0D9488',
    amber:   '#D97706',
    gray:    '#6B7280',
    coral:   '#F87171',
    green:   '#22C55E',
    background:     isDark ? '#0F172A' : '#FFFFFF',
    surface:        isDark ? '#1E293B' : '#F8FAFC',
    card:           isDark ? '#1E293B' : '#FFFFFF',
    textPrimary:    isDark ? '#F1F5F9' : '#0F172A',
    textSecondary:  isDark ? '#94A3B8' : '#64748B',
    border:         isDark ? '#334155' : '#E2E8F0',
  };
}
