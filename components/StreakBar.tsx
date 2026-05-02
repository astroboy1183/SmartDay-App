import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useThemeColors } from '@/context/ThemeContext';

interface Props {
  label: string;
  current: number;
  best: number;
}

export default function StreakBar({ label, current, best }: Props) {
  const colors = useThemeColors();
  const ratio = best > 0 ? current / best : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
        <Text style={styles.value}>{current}d</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <View style={[styles.fill, { flex: ratio }]} />
        <View style={{ flex: 1 - ratio }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  label: { ...Typography.body },
  value: { ...Typography.body, color: Colors.primary, fontWeight: '700' },
  track: { height: 8, borderRadius: 4, flexDirection: 'row', overflow: 'hidden' },
  fill: { backgroundColor: Colors.primary, borderRadius: 4 },
});
