import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useThemeColors } from '@/context/ThemeContext';

interface Props {
  message: string;
}

export default function AIInsightCard({ message }: Props) {
  const colors = useThemeColors();
  return (
    <View style={[styles.card, { backgroundColor: Colors.primary + '18' }]}>
      <Text style={styles.label}>✦ AI Insight</Text>
      <Text style={[styles.message, { color: colors.textPrimary }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderLeftWidth: 3, borderLeftColor: Colors.primary,
    borderRadius: 10, padding: Spacing.md, marginBottom: Spacing.md,
  },
  label: {
    ...Typography.caption, color: Colors.primary, fontWeight: '700',
    marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  message: { ...Typography.body, lineHeight: 22 },
});
