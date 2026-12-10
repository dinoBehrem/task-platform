import type { Task } from '../../../domain/tasks/task.js';
import type { TaskRepository } from '../task.repository.js';

export class GetTaskQuery {
  constructor(private readonly repository: TaskRepository) {}

  execute(id: string): Promise<Task | null> {
    return this.repository.findById(id);
  }
}
