import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useTheme, useThemeColors } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';

export default function SettingsScreen() {
  const colors = useThemeColors();
  const { isDark, setIsDark } = useTheme();
  const { session, signOut } = useAuth();

  const [notifDaily, setNotifDaily] = useState(true);
  const [notifMissed, setNotifMissed] = useState(true);
  const [notifStreak, setNotifStreak] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState(true);

  useEffect(() => {
    (async () => {
      const vals = await AsyncStorage.multiGet(['notif_daily', 'notif_missed', 'notif_streak', 'ai_suggestions']);
      const map = Object.fromEntries(vals);
      if (map.notif_daily    !== null) setNotifDaily(map.notif_daily !== 'false');
      if (map.notif_missed   !== null) setNotifMissed(map.notif_missed !== 'false');
      if (map.notif_streak   !== null) setNotifStreak(map.notif_streak === 'true');
      if (map.ai_suggestions !== null) setAiSuggestions(map.ai_suggestions !== 'false');
    })();
  }, []);

  async function toggle(key: string, value: boolean, setter: (v: boolean) => void) {
    setter(value);
    await AsyncStorage.setItem(key, value.toString());
  }

  async function handleSignOut() {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: signOut },
    ]);
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.surface }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>

        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>Account</Text>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Signed in as</Text>
          <Text style={[styles.value, { color: colors.textPrimary }]}>{session?.user.email ?? 'Not signed in'}</Text>
        </View>

        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>Notifications</Text>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <SettingRow label="Daily reminders" sub="8:00 AM" value={notifDaily}  onToggle={v => toggle('notif_daily',    v, setNotifDaily)}  colors={colors} />
          <SettingRow label="Missed task alerts"             value={notifMissed} onToggle={v => toggle('notif_missed',   v, setNotifMissed)} colors={colors} />
          <SettingRow label="Streak reminders"               value={notifStreak} onToggle={v => toggle('notif_streak',   v, setNotifStreak)} colors={colors} last />
        </View>

        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>AI Planner</Text>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <SettingRow label="AI suggestions on home" value={aiSuggestions} onToggle={v => toggle('ai_suggestions', v, setAiSuggestions)} colors={colors} />
          <View style={styles.row}>
            <View>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Work hours</Text>
              <Text style={[styles.sub, { color: colors.textSecondary }]}>9:00 AM – 6:00 PM</Text>
            </View>
          </View>
        </View>

        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>App</Text>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          {/* Dark mode is wired to ThemeContext so it takes effect immediately */}
          <SettingRow label="Dark mode" value={isDark} onToggle={setIsDark} colors={colors} last />
        </View>

        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
          <Text style={styles.signOutText}>Sign out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

interface RowProps {
  label: string;
  sub?: string;
  value: boolean;
  onToggle: (v: boolean) => void;
  colors: ReturnType<typeof useThemeColors>;
  last?: boolean;
}

function SettingRow({ label, sub, value, onToggle, colors, last }: RowProps) {
  return (
    <View style={[styles.settingRow, !last && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
        {sub && <Text style={[styles.sub, { color: colors.textSecondary }]}>{sub}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: colors.border, true: Colors.primary }}
        thumbColor="#fff"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: Spacing.md },
  sectionHeader: {
    ...Typography.caption, fontWeight: '700', textTransform: 'uppercase',
    letterSpacing: 0.5, marginTop: Spacing.lg, marginBottom: Spacing.xs,
  },
  card: { borderRadius: 12, padding: Spacing.md, marginBottom: Spacing.xs },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.sm },
  label: { ...Typography.body },
  value: { ...Typography.body, marginTop: 2 },
  sub: { ...Typography.caption, marginTop: 2 },
  signOutBtn: { backgroundColor: Colors.coral, borderRadius: 12, padding: Spacing.md, alignItems: 'center', marginTop: Spacing.xl },
  signOutText: { ...Typography.body, color: '#fff', fontWeight: '700' },
});
