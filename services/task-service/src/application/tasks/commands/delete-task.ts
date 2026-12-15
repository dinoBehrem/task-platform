import { ApplicationError } from '../../errors/application-error.js';
import type { TaskRepository } from '../task.repository.js';

export class DeleteTaskCommand {
  constructor(private readonly repository: TaskRepository) {}

  async execute(id: string): Promise<boolean> {
    const deleted = await this.repository.delete(id);
    if (!deleted) {
      throw new ApplicationError(
        `Task '${id}' was not found.`,
        'NOT_FOUND',
      );
    }
    return true;
  }
}
