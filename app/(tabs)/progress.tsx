import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useThemeColors } from '@/context/ThemeContext';
import HabitRow from '@/components/HabitRow';
import StreakBar from '@/components/StreakBar';
import { useStreaks } from '@/hooks/useStreaks';

type Tab = 'habits' | 'stats';
type Frequency = 'daily' | 'weekly';

export default function ProgressScreen() {
  const colors = useThemeColors();
  const [activeTab, setActiveTab] = useState<Tab>('habits');
  const { habits, toggleToday, addHabit, deleteHabit, clearAllHabits } = useStreaks();

  function confirmClearAll() {
    Alert.alert('Clear all habits', 'Delete all habits and their history?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete all', style: 'destructive', onPress: clearAllHabits },
    ]);
  }
  const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0);

  const [adding, setAdding] = useState(false);
  const [habitTitle, setHabitTitle] = useState('');
  const [frequency, setFrequency] = useState<Frequency>('daily');
  const inputRef = useRef<TextInput>(null);

  function openAdder() {
    setAdding(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  function cancel() {
    setAdding(false);
    setHabitTitle('');
    setFrequency('daily');
  }

  async function submit() {
    const trimmed = habitTitle.trim();
    if (!trimmed) return;
    await addHabit(trimmed, frequency);
    setHabitTitle('');
    setFrequency('daily');
    setAdding(false);
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Tab switcher */}
      <View style={[styles.tabBar, { borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        {(['habits', 'stats'] as Tab[]).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, { color: activeTab === tab ? Colors.primary : colors.textSecondary },
              activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={80}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {activeTab === 'habits' ? (
            <>
              <View style={styles.summary}>
                <View style={[styles.summaryItem, { backgroundColor: colors.surface }]}>
                  <Text style={styles.summaryValue}>🔥 {bestStreak}d</Text>
                  <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Best streak</Text>
                </View>
                <View style={[styles.summaryItem, { backgroundColor: colors.surface }]}>
                  <Text style={styles.summaryValue}>{habits.length}</Text>
                  <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Active habits</Text>
                </View>
              </View>

              <View style={styles.habitsHeader}>
                <Text style={[styles.habitsTitle, { color: colors.textPrimary }]}>My habits</Text>
                {habits.length > 0 && (
                  <TouchableOpacity onPress={confirmClearAll}>
                    <Text style={styles.clearAll}>Clear all</Text>
                  </TouchableOpacity>
                )}
              </View>

              {habits.map(habit => (
                <HabitRow key={habit.id} habit={habit} onToggleToday={() => toggleToday(habit.id)} onDelete={() => deleteHabit(habit.id)} />
              ))}

              {habits.length === 0 && !adding && (
                <Text style={[styles.emptyState, { color: colors.textSecondary }]}>No habits yet. Add one below!</Text>
              )}

              {adding ? (
                <View style={[styles.adder, { backgroundColor: colors.surface, borderColor: Colors.primary }]}>
                  <TextInput
                    ref={inputRef}
                    style={[styles.input, { color: colors.textPrimary }]}
                    placeholder="Habit name (e.g. Exercise, Read 30 min)"
                    placeholderTextColor={colors.textSecondary}
                    value={habitTitle}
                    onChangeText={setHabitTitle}
                    onSubmitEditing={submit}
                    returnKeyType="done"
                    maxLength={80}
                  />
                  <View style={styles.adderRow}>
                    <TouchableOpacity
                      style={[styles.freqPill, { borderColor: Colors.primary }, frequency === 'daily' && { backgroundColor: Colors.primary }]}
                      onPress={() => setFrequency('daily')}
                    >
                      <Text style={[styles.freqText, { color: frequency === 'daily' ? '#fff' : Colors.primary }]}>Daily</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.freqPill, { borderColor: Colors.primary }, frequency === 'weekly' && { backgroundColor: Colors.primary }]}
                      onPress={() => setFrequency('weekly')}
                    >
                      <Text style={[styles.freqText, { color: frequency === 'weekly' ? '#fff' : Colors.primary }]}>Weekly</Text>
                    </TouchableOpacity>
                    <View style={{ flex: 1 }} />
                    <TouchableOpacity onPress={cancel} style={styles.cancelBtn}>
                      <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={submit}
                      style={[styles.addConfirmBtn, !habitTitle.trim() && styles.addConfirmBtnDisabled]}
                      disabled={!habitTitle.trim()}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.addConfirmText}>Add</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity style={styles.addBtn} onPress={openAdder} activeOpacity={0.7}>
                  <Text style={styles.addBtnText}>+ New habit</Text>
                </TouchableOpacity>
              )}
            </>
          ) : (
            <>
              <View style={styles.statsGrid}>
                {[
                  { label: 'Tasks done', value: '—' },
                  { label: 'Completion rate', value: '—%' },
                  { label: 'Best streak', value: `${bestStreak}d` },
                  { label: 'Avg focus/day', value: '—h' },
                ].map(card => (
                  <View key={card.label} style={[styles.statCard, { backgroundColor: colors.surface }]}>
                    <Text style={styles.statValue}>{card.value}</Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{card.label}</Text>
                  </View>
                ))}
              </View>

              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Streak progress</Text>
              {habits.map(habit => (
                <StreakBar key={habit.id} label={habit.title} current={habit.streak} best={bestStreak} />
              ))}
              {habits.length === 0 && (
                <Text style={[styles.emptyState, { color: colors.textSecondary }]}>
                  Add habits in the Habits tab to see streaks here.
                </Text>
              )}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabBar: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: { flex: 1, paddingVertical: Spacing.sm + 2, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabText: { ...Typography.body },
  tabTextActive: { fontWeight: '700' },
  scroll: { padding: Spacing.md },
  summary: { flexDirection: 'row', marginBottom: Spacing.lg, gap: Spacing.md },
  summaryItem: { flex: 1, borderRadius: 10, padding: Spacing.md, alignItems: 'center' },
  summaryValue: { ...Typography.subheading, color: Colors.primary, fontWeight: '700' },
  summaryLabel: { ...Typography.caption, marginTop: 4 },
  emptyState: { ...Typography.body, textAlign: 'center', marginTop: Spacing.xl, marginBottom: Spacing.md },
  addBtn: {
    borderWidth: 1.5, borderStyle: 'dashed', borderColor: Colors.primary,
    borderRadius: 10, padding: Spacing.md, alignItems: 'center', marginTop: Spacing.md,
  },
  addBtnText: { ...Typography.body, color: Colors.primary, fontWeight: '600' },
  adder: { borderWidth: 1.5, borderRadius: 10, padding: Spacing.sm, marginTop: Spacing.md },
  input: { ...Typography.body, padding: Spacing.sm, minHeight: 40 },
  adderRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginTop: Spacing.xs, paddingHorizontal: Spacing.xs },
  freqPill: { borderWidth: 1.5, borderRadius: 20, paddingHorizontal: Spacing.sm, paddingVertical: 3 },
  freqText: { ...Typography.caption, fontWeight: '600' },
  cancelBtn: { paddingHorizontal: Spacing.sm, paddingVertical: 6 },
  cancelText: { ...Typography.body },
  addConfirmBtn: { backgroundColor: Colors.primary, borderRadius: 8, paddingHorizontal: Spacing.md, paddingVertical: 6 },
  addConfirmBtnDisabled: { backgroundColor: Colors.gray },
  addConfirmText: { ...Typography.body, color: '#fff', fontWeight: '700' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  statCard: { width: '47%', borderRadius: 10, padding: Spacing.md, alignItems: 'center' },
  statValue: { ...Typography.subheading, color: Colors.primary, fontWeight: '700' },
  statLabel: { ...Typography.caption, marginTop: 4, textAlign: 'center' },
  sectionTitle: { ...Typography.subheading, marginBottom: Spacing.sm },
  habitsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm },
  habitsTitle: { ...Typography.subheading },
  clearAll: { ...Typography.caption, color: Colors.coral, fontWeight: '600' },
});
