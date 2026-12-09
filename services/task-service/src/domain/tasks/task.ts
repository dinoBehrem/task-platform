import type { TaskPriority } from './task-priority.js';
import type { TaskStatus } from './task-status.js';

export interface Task {
  id: string;
  projectId: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: Date;
}
