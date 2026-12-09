import type { Task } from '../../domain/tasks/task.js';

export interface TaskRepository {
  findByProject(projectId: string): Promise<Task[]>;
  findById(id: string): Promise<Task | null>;
  create(task: Task): Promise<Task>;
  update(task: Task): Promise<Task>;
  delete(id: string): Promise<boolean>;
}
