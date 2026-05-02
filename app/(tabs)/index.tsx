import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useThemeColors } from '@/context/ThemeContext';
import AIInsightCard from '@/components/AIInsightCard';
import TaskRow from '@/components/TaskRow';
import { useTasks } from '@/hooks/useTasks';
import { Priority } from '@/services/taskService';

const PRIORITIES: { label: string; value: Priority; color: string }[] = [
  { label: 'High', value: 'high', color: Colors.coral },
  { label: 'Med',  value: 'med',  color: Colors.amber },
  { label: 'Low',  value: 'low',  color: Colors.gray  },
];

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const colors = useThemeColors();
  const { tasks, toggleTask, addTask, removeTask, clearAllTasks } = useTasks();

  function confirmClearAll() {
    Alert.alert('Clear all tasks', 'Delete all tasks for today?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete all', style: 'destructive', onPress: clearAllTasks },
    ]);
  }
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('med');
  const inputRef = useRef<TextInput>(null);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const pendingCount = tasks.filter(t => t.status === 'pending').length;

  function openAdder() {
    setAdding(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  function cancel() {
    setAdding(false);
    setTitle('');
    setPriority('med');
  }

  async function submit() {
    const trimmed = title.trim();
    if (!trimmed) return;
    await addTask(trimmed, priority);
    setTitle('');
    setPriority('med');
    setAdding(false);
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={80}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.greeting, { color: colors.textPrimary }]}>{greeting()} 👋</Text>
            <Text style={[styles.date, { color: colors.textSecondary }]}>{today}</Text>
            <Text style={styles.taskCount}>{pendingCount} tasks due today</Text>
          </View>

          {/* Quick-add bar */}
          {adding ? (
            <View style={[styles.adder, { backgroundColor: colors.surface, borderColor: Colors.primary }]}>
              <TextInput
                ref={inputRef}
                style={[styles.input, { color: colors.textPrimary }]}
                placeholder="What do you need to do?"
                placeholderTextColor={colors.textSecondary}
                value={title}
                onChangeText={setTitle}
                onSubmitEditing={submit}
                returnKeyType="done"
                maxLength={120}
              />
              <View style={styles.pills}>
                {PRIORITIES.map(p => (
                  <TouchableOpacity
                    key={p.value}
                    style={[styles.pill, { borderColor: p.color }, priority === p.value && { backgroundColor: p.color }]}
                    onPress={() => setPriority(p.value)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.pillText, { color: priority === p.value ? '#fff' : p.color }]}>{p.label}</Text>
                  </TouchableOpacity>
                ))}
                <View style={{ flex: 1 }} />
                <TouchableOpacity onPress={cancel} style={styles.cancelBtn}>
                  <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={submit}
                  style={[styles.addBtn, !title.trim() && styles.addBtnDisabled]}
                  disabled={!title.trim()}
                  activeOpacity={0.8}
                >
                  <Text style={styles.addBtnText}>Add</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.quickAdd} onPress={openAdder} activeOpacity={0.7}>
              <Text style={[styles.quickAddPlaceholder, { color: colors.textSecondary }]}>+ Add a task...</Text>
            </TouchableOpacity>
          )}

          {/* AI Insight */}
          <AIInsightCard message="Schedule your deep work session first — you complete 80% more tasks before noon." />

          {/* Task list */}
          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Due today</Text>
            {tasks.length > 0 && (
              <TouchableOpacity onPress={confirmClearAll}>
                <Text style={styles.clearAll}>Clear all</Text>
              </TouchableOpacity>
            )}
          </View>
          {tasks.map(task => (
            <TaskRow key={task.id} task={task} onToggle={() => toggleTask(task.id)} onDelete={() => removeTask(task.id)} />
          ))}
          {tasks.length === 0 && (
            <Text style={[styles.emptyState, { color: colors.textSecondary }]}>No tasks yet. Add one above!</Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md },
  header: { marginBottom: Spacing.lg },
  greeting: { ...Typography.heading },
  date: { ...Typography.body, marginTop: 2 },
  taskCount: { ...Typography.caption, color: Colors.primary, marginTop: 4 },
  quickAdd: {
    borderWidth: 1.5, borderStyle: 'dashed', borderColor: Colors.primary,
    borderRadius: 10, padding: Spacing.md, marginBottom: Spacing.md,
  },
  quickAddPlaceholder: { ...Typography.body },
  adder: {
    borderWidth: 1.5, borderRadius: 10,
    padding: Spacing.sm, marginBottom: Spacing.md,
  },
  input: { ...Typography.body, padding: Spacing.sm, minHeight: 40 },
  pills: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginTop: Spacing.xs, paddingHorizontal: Spacing.xs },
  pill: { borderWidth: 1.5, borderRadius: 20, paddingHorizontal: Spacing.sm, paddingVertical: 3 },
  pillText: { ...Typography.caption, fontWeight: '600' },
  cancelBtn: { paddingHorizontal: Spacing.sm, paddingVertical: 6 },
  cancelText: { ...Typography.body },
  addBtn: { backgroundColor: Colors.primary, borderRadius: 8, paddingHorizontal: Spacing.md, paddingVertical: 6 },
  addBtnDisabled: { backgroundColor: Colors.gray },
  addBtnText: { ...Typography.body, color: '#fff', fontWeight: '700' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm },
  sectionTitle: { ...Typography.subheading },
  clearAll: { ...Typography.caption, color: Colors.coral, fontWeight: '600' },
  emptyState: { ...Typography.body, textAlign: 'center', marginTop: Spacing.xl },
});
