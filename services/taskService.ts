import { v4 as uuidv4 } from 'uuid';
import { getDb } from '@/db/database';

export type Priority = 'high' | 'med' | 'low';
export type TaskStatus = 'pending' | 'done' | 'skipped';

export interface Task {
  id: string;
  title: string;
  priority: Priority;
  status: TaskStatus;
  due_date: string | null;
  scheduled_time: string | null;
  recurrence_rule: string | null;
  synced: number;
  created_at: string;
  updated_at: string;
}

export async function getTodayTasks(): Promise<Task[]> {
  const today = new Date().toISOString().split('T')[0];
  const database = getDb();
  return database.getAllAsync<Task>(
    `SELECT * FROM tasks WHERE due_date = ? AND status != 'skipped' ORDER BY scheduled_time ASC`,
    [today],
  );
}

export async function getAllPendingTasks(): Promise<Task[]> {
  const database = getDb();
  return database.getAllAsync<Task>(
    `SELECT * FROM tasks WHERE status = 'pending' ORDER BY due_date ASC`,
  );
}

export async function createTask(
  title: string,
  priority: Priority = 'med',
  dueDate?: string,
): Promise<Task> {
  const now = new Date().toISOString();
  const task: Task = {
    id: uuidv4(),
    title,
    priority,
    status: 'pending',
    due_date: dueDate ?? new Date().toISOString().split('T')[0],
    scheduled_time: null,
    recurrence_rule: null,
    synced: 0,
    created_at: now,
    updated_at: now,
  };
  const database = getDb();
  await database.runAsync(
    `INSERT INTO tasks (id, title, priority, status, due_date, scheduled_time, recurrence_rule, synced, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [task.id, task.title, task.priority, task.status, task.due_date, task.scheduled_time, task.recurrence_rule, task.synced, task.created_at, task.updated_at],
  );
  return task;
}

export async function updateTaskStatus(id: string, status: TaskStatus): Promise<void> {
  const now = new Date().toISOString();
  const database = getDb();
  await database.runAsync(
    `UPDATE tasks SET status = ?, synced = 0, updated_at = ? WHERE id = ?`,
    [status, now, id],
  );
}

export async function deleteTask(id: string): Promise<void> {
  const database = getDb();
  await database.runAsync(`DELETE FROM tasks WHERE id = ?`, [id]);
}

export async function deleteAllTodayTasks(): Promise<void> {
  const today = new Date().toISOString().split('T')[0];
  const database = getDb();
  await database.runAsync(`DELETE FROM tasks WHERE due_date = ?`, [today]);
}
