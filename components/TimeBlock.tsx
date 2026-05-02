import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useThemeColors } from '@/context/ThemeContext';

export type TimeBlockType = 'deep_work' | 'meeting' | 'review' | 'break';

export interface TimeBlockData {
  time: string;
  task_id: string | null;
  title: string;
  duration_mins: number;
  type: TimeBlockType;
}

interface Props {
  block: TimeBlockData;
}

const TYPE_COLORS: Record<TimeBlockType, string> = {
  deep_work: Colors.primary,
  meeting:   Colors.teal,
  review:    Colors.amber,
  break:     Colors.gray,
};

const TYPE_LABELS: Record<TimeBlockType, string> = {
  deep_work: 'Deep Work',
  meeting:   'Meeting',
  review:    'Review',
  break:     'Break',
};

export default function TimeBlock({ block }: Props) {
  const colors = useThemeColors();
  const color = TYPE_COLORS[block.type];

  return (
    <View style={styles.row}>
      <Text style={[styles.time, { color: colors.textSecondary }]}>{block.time}</Text>
      <View style={[styles.card, { backgroundColor: colors.surface, borderLeftColor: color }]}>
        <Text style={[styles.title, { color }]} numberOfLines={1}>{block.title}</Text>
        <View style={styles.meta}>
          <Text style={[styles.meta_text, { color: colors.textSecondary }]}>{TYPE_LABELS[block.type]}</Text>
          <Text style={[styles.meta_text, { color: colors.textSecondary }]}>{block.duration_mins}m</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: Spacing.sm },
  time: { ...Typography.caption, width: 44, paddingTop: Spacing.sm + 2 },
  card: { flex: 1, borderRadius: 10, borderLeftWidth: 4, padding: Spacing.sm + 2 },
  title: { ...Typography.body, fontWeight: '600' },
  meta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  meta_text: { ...Typography.caption },
});
