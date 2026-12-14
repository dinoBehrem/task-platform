export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  labels: string[];
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
}

export interface CreateTaskInput {
  projectId: string;
  title: string;
  description?: string | null;
  labels: string[];
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  labels?: string[];
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
}

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  label?: string;
}

export type TaskSortField = 'DUE_DATE' | 'PRIORITY' | 'CREATED_AT';
export type TaskSortDirection = 'ASC' | 'DESC';

export interface TaskSort {
  field: TaskSortField;
  direction: TaskSortDirection;
}
