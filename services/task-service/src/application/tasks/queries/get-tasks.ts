import type { Task } from '../../../domain/tasks/task.js';
import type { TaskRepository } from '../task.repository.js';

export class GetTasksQuery {
  constructor(private readonly repository: TaskRepository) {}

  execute(projectId: string): Promise<Task[]> {
    return this.repository.findByProject(projectId);
  }
}
