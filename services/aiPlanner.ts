import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from './taskService';
import { TimeBlockData } from '@/components/TimeBlock';
import { supabase } from './supabaseService';

export async function generateDayPlan(tasks: Task[]): Promise<TimeBlockData[]> {
  // Require an active session — the Edge Function verifies this JWT server-side,
  // keeping ANTHROPIC_API_KEY out of the app bundle entirely.
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    throw new Error('Sign in required to use the AI planner.');
  }

  const [focusStart, focusEnd, workStart, workEnd] = await AsyncStorage.multiGet([
    'focus_start', 'focus_end', 'work_start', 'work_end',
  ]).then(pairs => pairs.map(([, v]) => v));

  const pendingTasks = tasks
    .filter(t => t.status === 'pending')
    .map(t => ({ id: t.id, title: t.title, priority: t.priority }));

  const { data, error } = await supabase.functions.invoke('generate-plan', {
    body: {
      tasks: pendingTasks,
      focusStart: focusStart ?? '09:00',
      focusEnd:   focusEnd   ?? '12:00',
      workStart:  workStart  ?? '09:00',
      workEnd:    workEnd    ?? '18:00',
    },
  });

  if (error) throw new Error(error.message);
  return data as TimeBlockData[];
}
