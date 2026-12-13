import type { TaskPriority } from './task-priority.js';
import type { TaskStatus } from './task-status.js';

export interface Task {
  _id: string;
  projectId: string;
  title: string;
  description: string | null;
  labels: string[];
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  createdAt: Date;
}
