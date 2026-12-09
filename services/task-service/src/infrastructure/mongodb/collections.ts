import type { Collection, Document } from 'mongodb';

export const TASKS_COLLECTION = 'tasks';

export interface TaskDocument extends Document {
  _id: string;
  projectId: string;
  title: string;
  labels: string[];
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: Date;
}

export type TasksCollection = Collection<TaskDocument>;
