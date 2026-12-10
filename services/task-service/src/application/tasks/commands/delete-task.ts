import type { TaskRepository } from '../task.repository.js';

export class DeleteTaskCommand {
  constructor(private readonly repository: TaskRepository) {}

  execute(id: string): Promise<boolean> {
    return this.repository.delete(id);
  }
}
