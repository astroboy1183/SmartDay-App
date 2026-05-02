import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Task } from '@/services/taskService';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useThemeColors } from '@/context/ThemeContext';

interface Props {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
}

const PRIORITY_COLORS: Record<string, string> = {
  high: Colors.coral,
  med: Colors.amber,
  low: Colors.gray,
};

export default function TaskRow({ task, onToggle, onDelete }: Props) {
  const colors = useThemeColors();
  const isDone = task.status === 'done';
  const priorityColor = isDone ? Colors.gray : PRIORITY_COLORS[task.priority];

  function confirmDelete() {
    Alert.alert('Delete task', `Delete "${task.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);
  }

  return (
    <TouchableOpacity
      style={[styles.row, { backgroundColor: colors.surface }]}
      onPress={onToggle}
      onLongPress={confirmDelete}
      activeOpacity={0.7}
    >
      <View style={[styles.checkbox, isDone && styles.checkboxDone]}>
        {isDone && <Text style={styles.checkmark}>✓</Text>}
      </View>
      <View style={styles.content}>
        <Text style={[styles.title, { color: isDone ? Colors.gray : colors.textPrimary }, isDone && styles.titleDone]}>
          {task.title}
        </Text>
        {task.scheduled_time && (
          <Text style={[styles.time, { color: colors.textSecondary }]}>{task.scheduled_time}</Text>
        )}
      </View>
      <View style={[styles.badge, { backgroundColor: priorityColor + '22' }]}>
        <Text style={[styles.badgeText, { color: priorityColor }]}>
          {isDone ? 'done' : task.priority}
        </Text>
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
  title: { ...Typography.body },
  titleDone: { textDecorationLine: 'line-through' },
  time: { ...Typography.caption, marginTop: 2 },
  badge: { paddingHorizontal: Spacing.xs + 2, paddingVertical: 2, borderRadius: 6 },
  badgeText: { ...Typography.caption, fontWeight: '600' },
});
