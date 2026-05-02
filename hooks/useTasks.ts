import { useState, useEffect, useCallback } from 'react';
import { getTodayTasks, updateTaskStatus, createTask, deleteTask, deleteAllTodayTasks, Task, Priority } from '@/services/taskService';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getTodayTasks();
      setTasks(data);
    } catch {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleTask = useCallback(async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const next = task.status === 'done' ? 'pending' : 'done';
    await updateTaskStatus(id, next);
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: next } : t));
  }, [tasks]);

  const addTask = useCallback(async (title: string, priority: Priority = 'med') => {
    const task = await createTask(title, priority);
    setTasks(prev => [...prev, task]);
    return task;
  }, []);

  const removeTask = useCallback(async (id: string) => {
    await deleteTask(id);
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const clearAllTasks = useCallback(async () => {
    await deleteAllTodayTasks();
    setTasks([]);
  }, []);

  return { tasks, loading, error, toggleTask, addTask, removeTask, clearAllTasks, reload: load };
}
