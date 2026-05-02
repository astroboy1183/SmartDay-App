import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '@/db/database';
import { HabitWithStreak } from '@/components/HabitRow';

interface RawHabit { id: string; title: string; frequency: string }
interface RawLog { completed_date: string; completed: number }

export function useStreaks() {
  const [habits, setHabits] = useState<HabitWithStreak[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const database = getDb();
      const rawHabits = await database.getAllAsync<RawHabit>(
        `SELECT * FROM habits ORDER BY created_at ASC`,
      );

      const today = new Date();
      const result: HabitWithStreak[] = [];

      for (const habit of rawHabits) {
        const logs = await database.getAllAsync<RawLog>(
          `SELECT completed_date, completed FROM habit_logs WHERE habit_id = ? ORDER BY completed_date DESC LIMIT 30`,
          [habit.id],
        );

        const logMap = new Map(logs.map(l => [l.completed_date, l.completed === 1]));
        const todayStr = today.toISOString().split('T')[0];
        const completedToday = logMap.get(todayStr) ?? false;

        const completedDays = Array.from({ length: 7 }, (_, i) => {
          const d = new Date(today);
          // Start from Monday of current week
          const dayOfWeek = today.getDay() === 0 ? 6 : today.getDay() - 1;
          d.setDate(today.getDate() - dayOfWeek + i);
          return logMap.get(d.toISOString().split('T')[0]) ?? false;
        });

        let streak = 0;
        for (let i = 0; i < 30; i++) {
          const d = new Date(today);
          d.setDate(today.getDate() - i);
          const dateStr = d.toISOString().split('T')[0];
          if (logMap.get(dateStr)) streak++;
          else break;
        }

        result.push({ id: habit.id, title: habit.title, streak, completedDays, completedToday });
      }

      setHabits(result);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleToday = useCallback(async (habitId: string) => {
    const database = getDb();
    const today = new Date().toISOString().split('T')[0];
    const existing = await database.getFirstAsync<{ id: string; completed: number }>(
      `SELECT id, completed FROM habit_logs WHERE habit_id = ? AND completed_date = ?`,
      [habitId, today],
    );

    if (existing) {
      await database.runAsync(
        `UPDATE habit_logs SET completed = ? WHERE id = ?`,
        [existing.completed === 1 ? 0 : 1, existing.id],
      );
    } else {
      const id = `${Date.now()}-${Math.random()}`;
      await database.runAsync(
        `INSERT INTO habit_logs (id, habit_id, completed_date, completed) VALUES (?, ?, ?, 1)`,
        [id, habitId, today],
      );
    }
    await load();
  }, [load]);

  const addHabit = useCallback(async (title: string, frequency: 'daily' | 'weekly' = 'daily') => {
    const database = getDb();
    const id = uuidv4();
    const now = new Date().toISOString();
    await database.runAsync(
      `INSERT INTO habits (id, title, frequency, created_at) VALUES (?, ?, ?, ?)`,
      [id, title, frequency, now],
    );
    await load();
  }, [load]);

  const deleteHabit = useCallback(async (habitId: string) => {
    const database = getDb();
    await database.runAsync(`DELETE FROM habit_logs WHERE habit_id = ?`, [habitId]);
    await database.runAsync(`DELETE FROM habits WHERE id = ?`, [habitId]);
    await load();
  }, [load]);

  const clearAllHabits = useCallback(async () => {
    const database = getDb();
    await database.runAsync(`DELETE FROM habit_logs`);
    await database.runAsync(`DELETE FROM habits`);
    await load();
  }, [load]);

  return { habits, loading, toggleToday, addHabit, deleteHabit, clearAllHabits, reload: load };
}
