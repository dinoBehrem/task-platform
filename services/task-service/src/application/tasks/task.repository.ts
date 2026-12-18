import type { Task } from '../../domain/tasks/task.js';
import type { TaskPriority } from '../../domain/tasks/task-priority.js';
import type { TaskStatus } from '../../domain/tasks/task-status.js';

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

export interface TaskStatusCount {
  status: TaskStatus;
  count: number;
}

export interface TaskRepository {
  findByProject(
    projectId: string,
    filters?: TaskFilters,
    sort?: TaskSort,
  ): Promise<Task[]>;
  findPageByProject(
    projectId: string,
    filters: TaskFilters | undefined,
    sort: TaskSort | undefined,
    limit: number,
    after?: string,
  ): Promise<Task[]>;
  countByStatusForProject(projectId: string): Promise<TaskStatusCount[]>;
  findById(id: string): Promise<Task | null>;
  create(task: Task): Promise<Task>;
  update(task: Task): Promise<Task>;
  delete(id: string): Promise<boolean>;
}
