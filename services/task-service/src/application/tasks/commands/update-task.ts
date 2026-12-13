import { ApplicationError } from '../../errors/application-error.js';
import type { TaskPriority } from '../../../domain/tasks/task-priority.js';
import { isTaskPriority } from '../../../domain/tasks/task-priority.js';
import type { TaskStatus } from '../../../domain/tasks/task-status.js';
import { isTaskStatus } from '../../../domain/tasks/task-status.js';
import type { Task } from '../../../domain/tasks/task.js';
import type { TaskRepository } from '../task.repository.js';
import { normalizeTaskLabels } from './normalize-task-labels.js';

export interface UpdateTaskInput {
  title?: string | null;
  description?: string | null;
  labels?: string[] | null;
  status?: TaskStatus | null;
  priority?: TaskPriority | null;
  dueDate?: Date | null;
}

export class UpdateTaskCommand {
  constructor(private readonly repository: TaskRepository) {}

  async execute(id: string, input: UpdateTaskInput): Promise<Task | null> {
    const task = await this.repository.findById(id);
    if (!task) {
      return null;
    }

    if (
      input.title === null
      || input.labels === null
      || input.status === null
      || input.priority === null
    ) {
      throw new ApplicationError(
        'Task fields cannot be null when updating.',
        'BAD_USER_INPUT',
      );
    }

    if (input.title !== undefined) {
      if (!input.title.trim()) {
        throw new ApplicationError('Task title is required.', 'BAD_USER_INPUT');
      }
      task.title = input.title.trim();
    }
    if (input.description !== undefined) {
      task.description = input.description?.trim() || null;
    }
    if (input.labels !== undefined) {
      task.labels = normalizeTaskLabels(input.labels);
    }
    if (input.status !== undefined) {
      if (!isTaskStatus(input.status)) {
        throw new ApplicationError('Invalid task status.', 'BAD_USER_INPUT');
      }
      task.status = input.status;
    }
    if (input.priority !== undefined) {
      if (!isTaskPriority(input.priority)) {
        throw new ApplicationError('Invalid task priority.', 'BAD_USER_INPUT');
      }
      task.priority = input.priority;
    }
    if (input.dueDate !== undefined) {
      if (
        input.dueDate !== null
        && (!(input.dueDate instanceof Date) || Number.isNaN(input.dueDate.getTime()))
      ) {
        throw new ApplicationError('Invalid task due date.', 'BAD_USER_INPUT');
      }
      task.dueDate = input.dueDate;
    }

    return this.repository.update(task);
  }
}
