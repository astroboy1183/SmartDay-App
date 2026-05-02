import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useThemeColors } from '@/context/ThemeContext';
import TimeBlock, { TimeBlockData } from '@/components/TimeBlock';
import { generateDayPlan } from '@/services/aiPlanner';
import { useTasks } from '@/hooks/useTasks';

const START_HOURS = [5, 6, 7, 8, 9, 10, 11, 12];
const END_HOURS   = [10, 11, 12, 13, 14, 15, 16, 17, 18];

function formatHour(h: number): string {
  if (h === 0)  return '12am';
  if (h < 12)   return `${h}am`;
  if (h === 12) return '12pm';
  return `${h - 12}pm`;
}

export default function PlannerScreen() {
  const colors = useThemeColors();
  const { tasks } = useTasks();
  const [blocks, setBlocks]       = useState<TimeBlockData[]>([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const [editing, setEditing]     = useState(false);
  const [focusStart, setFocusStart] = useState(9);
  const [focusEnd, setFocusEnd]     = useState(12);

  useEffect(() => {
    AsyncStorage.multiGet(['focus_start', 'focus_end']).then(vals => {
      const map = Object.fromEntries(vals);
      if (map.focus_start) setFocusStart(Number(map.focus_start));
      if (map.focus_end)   setFocusEnd(Number(map.focus_end));
    });
  }, []);

  async function saveFocusHours() {
    await AsyncStorage.multiSet([
      ['focus_start', String(focusStart)],
      ['focus_end',   String(focusEnd)],
    ]);
    setEditing(false);
  }

  const replan = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const plan = await generateDayPlan(tasks);
      setBlocks(plan);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not generate plan.');
    } finally {
      setLoading(false);
    }
  }, [tasks]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Focus hours pill */}
        <View style={[styles.focusPill, { backgroundColor: Colors.primary + '18' }]}>
          <Text style={styles.focusText}>
            Focus hours: {formatHour(focusStart)} – {formatHour(focusEnd)}
          </Text>
          <TouchableOpacity onPress={() => setEditing(e => !e)}>
            <Text style={styles.editLink}>{editing ? 'cancel' : 'edit'}</Text>
          </TouchableOpacity>
        </View>

        {/* Inline editor */}
        {editing && (
          <View style={[styles.editor, { backgroundColor: colors.surface }]}>
            <Text style={[styles.editorLabel, { color: colors.textSecondary }]}>From</Text>
            <View style={styles.hourRow}>
              {START_HOURS.map(h => (
                <TouchableOpacity
                  key={h}
                  style={[styles.hourPill, { borderColor: Colors.primary }, h === focusStart && styles.hourPillActive]}
                  onPress={() => { setFocusStart(h); if (h >= focusEnd) setFocusEnd(h + 1); }}
                >
                  <Text style={[styles.hourText, { color: h === focusStart ? '#fff' : Colors.primary }]}>
                    {formatHour(h)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.editorLabel, { color: colors.textSecondary, marginTop: Spacing.sm }]}>To</Text>
            <View style={styles.hourRow}>
              {END_HOURS.filter(h => h > focusStart).map(h => (
                <TouchableOpacity
                  key={h}
                  style={[styles.hourPill, { borderColor: Colors.primary }, h === focusEnd && styles.hourPillActive]}
                  onPress={() => setFocusEnd(h)}
                >
                  <Text style={[styles.hourText, { color: h === focusEnd ? '#fff' : Colors.primary }]}>
                    {formatHour(h)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={saveFocusHours}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
        )}

        {blocks.length === 0 && !loading && (
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No plan yet</Text>
            <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
              Tap &quot;Re-plan with AI&quot; to generate today&apos;s schedule.
            </Text>
          </View>
        )}

        {loading && <ActivityIndicator color={Colors.primary} size="large" style={{ marginTop: Spacing.xl }} />}
        {error && <Text style={styles.error}>{error}</Text>}

        {blocks.map((block, i) => <TimeBlock key={i} block={block} />)}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity style={styles.replanBtn} onPress={replan} disabled={loading} activeOpacity={0.8}>
          <Text style={styles.replanText}>✦ Re-plan with AI</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md, paddingBottom: 100 },
  focusPill: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderRadius: 20, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, marginBottom: Spacing.sm,
  },
  focusText: { ...Typography.body, color: Colors.primary, fontWeight: '600' },
  editLink: { ...Typography.body, color: Colors.primary, textDecorationLine: 'underline' },
  editor: {
    borderRadius: 12, padding: Spacing.md, marginBottom: Spacing.lg,
  },
  editorLabel: { ...Typography.caption, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: Spacing.xs },
  hourRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  hourPill: {
    borderWidth: 1.5, borderRadius: 20,
    paddingHorizontal: Spacing.sm, paddingVertical: 4,
  },
  hourPillActive: { backgroundColor: Colors.primary },
  hourText: { ...Typography.caption, fontWeight: '600' },
  saveBtn: {
    backgroundColor: Colors.primary, borderRadius: 8,
    paddingVertical: Spacing.sm, alignItems: 'center', marginTop: Spacing.md,
  },
  saveBtnText: { ...Typography.body, color: '#fff', fontWeight: '700' },
  empty: { alignItems: 'center', marginTop: Spacing.xl * 2 },
  emptyTitle: { ...Typography.subheading, marginBottom: Spacing.sm },
  emptyBody: { ...Typography.body, textAlign: 'center' },
  error: { ...Typography.body, color: Colors.coral, textAlign: 'center', marginTop: Spacing.md },
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: Spacing.md, borderTopWidth: 1,
  },
  replanBtn: { backgroundColor: Colors.primary, borderRadius: 12, padding: Spacing.md, alignItems: 'center' },
  replanText: { ...Typography.body, color: '#fff', fontWeight: '700' },
});
