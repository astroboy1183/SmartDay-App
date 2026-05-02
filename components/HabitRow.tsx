import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useThemeColors } from '@/context/ThemeContext';

export interface HabitWithStreak {
  id: string;
  title: string;
  streak: number;
  completedDays: boolean[];
  completedToday: boolean;
}

interface Props {
  habit: HabitWithStreak;
  onToggleToday: () => void;
  onDelete: () => void;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function HabitRow({ habit, onToggleToday, onDelete }: Props) {
  const colors = useThemeColors();

  function confirmDelete() {
    Alert.alert('Delete habit', `Delete "${habit.title}"? This will remove all its history.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);
  }

  return (
    <TouchableOpacity
      style={[styles.row, { backgroundColor: colors.surface }]}
      onPress={onToggleToday}
      onLongPress={confirmDelete}
      activeOpacity={0.7}
    >
      <View style={[styles.checkbox, habit.completedToday && styles.checkboxDone]}>
        {habit.completedToday && <Text style={styles.checkmark}>✓</Text>}
      </View>

      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{habit.title}</Text>
        <View style={styles.dots}>
          {DAY_LABELS.map((label, i) => (
            <View key={i} style={styles.dotCol}>
              <View style={[styles.dot, { backgroundColor: colors.border }, habit.completedDays[i] && styles.dotFilled]} />
              <Text style={[styles.dayLabel, { color: colors.textSecondary }]}>{label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.streakBadge}>
        <Text style={styles.streakText}>{habit.streak}d</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: Spacing.sm, paddingHorizontal: Spacing.sm,
    marginBottom: Spacing.xs, borderRadius: 10,
  },
  checkbox: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2,
    borderColor: Colors.gray, alignItems: 'center', justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  checkboxDone: { backgroundColor: Colors.green, borderColor: Colors.green },
  checkmark: { color: '#fff', fontSize: 13, fontWeight: '700' },
  content: { flex: 1 },
  title: { ...Typography.body, marginBottom: 6 },
  dots: { flexDirection: 'row', gap: 6 },
  dotCol: { alignItems: 'center', gap: 2 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotFilled: { backgroundColor: Colors.green },
  dayLabel: { fontSize: 9 },
  streakBadge: {
    backgroundColor: Colors.primary + '18',
    paddingHorizontal: Spacing.xs + 2, paddingVertical: 2, borderRadius: 6, marginLeft: Spacing.sm,
  },
  streakText: { ...Typography.caption, color: Colors.primary, fontWeight: '700' },
});
