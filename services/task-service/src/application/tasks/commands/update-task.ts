import { ApplicationError } from '../../errors/application-error.js';
import type { TaskPriority } from '../../../domain/tasks/task-priority.js';
import { isTaskPriority } from '../../../domain/tasks/task-priority.js';
import type { TaskStatus } from '../../../domain/tasks/task-status.js';
import { isTaskStatus } from '../../../domain/tasks/task-status.js';
import type { Task } from '../../../domain/tasks/task.js';
import type { TaskRepository } from '../task.repository.js';
import { normalizeTaskLabels } from './normalize-task-labels.js';

const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 1_000;

export interface UpdateTaskInput {
  title?: string | null;
  description?: string | null;
  labels?: string[] | null;
  status?: TaskStatus | null;
  priority?: TaskPriority | null;
  dueDate?: Date | null;
}

type ValidatedUpdateTaskInput = Omit<
  UpdateTaskInput,
  'title' | 'labels' | 'status' | 'priority'
> & {
  title?: string;
  labels?: string[];
  status?: TaskStatus;
  priority?: TaskPriority;
};

export class UpdateTaskCommand {
  constructor(private readonly repository: TaskRepository) {}

  async execute(id: string, input: UpdateTaskInput): Promise<Task | null> {
    const task = await this.repository.findById(id);
    if (!task) {
      throw new ApplicationError(
        `Task '${id}' was not found.`,
        'NOT_FOUND',
      );
    }

    this.validateInput(input);
    this.applyUpdates(task, input);

    return this.repository.update(task);
  }

  private applyUpdates(
    task: Task,
    input: ValidatedUpdateTaskInput,
  ): void {
    if (input.title !== undefined) {
      task.title = input.title.trim();
    }
    if (input.description !== undefined) {
      task.description = input.description?.trim() || null;
    }
    if (input.labels !== undefined) {
      task.labels = normalizeTaskLabels(input.labels);
    }
    if (input.status !== undefined) {
      task.status = input.status;
    }
    if (input.priority !== undefined) {
      task.priority = input.priority;
    }
    if (input.dueDate !== undefined) {
      task.dueDate = input.dueDate;
    }
  }

  private validateInput(
    input: UpdateTaskInput,
  ): asserts input is ValidatedUpdateTaskInput {
    if (input.title === null) {
      throw new ApplicationError(
        'Task title cannot be null when updating.',
        'BAD_USER_INPUT',
        'title',
      );
    }
    if (input.labels === null) {
      throw new ApplicationError(
        'Task labels cannot be null when updating.',
        'BAD_USER_INPUT',
        'labels',
      );
    }
    if (input.status === null) {
      throw new ApplicationError(
        'Task status cannot be null when updating.',
        'BAD_USER_INPUT',
        'status',
      );
    }
    if (input.priority === null) {
      throw new ApplicationError(
        'Task priority cannot be null when updating.',
        'BAD_USER_INPUT',
        'priority',
      );
    }

    if (input.title !== undefined) {
      if (!input.title.trim()) {
        throw new ApplicationError(
          'Task title is required.',
          'BAD_USER_INPUT',
          'title',
        );
      }
      if (input.title.length > MAX_TITLE_LENGTH) {
        throw new ApplicationError(
          `Task title must be ${MAX_TITLE_LENGTH} characters or fewer.`,
          'BAD_USER_INPUT',
          'title',
        );
      }
    }
    if (input.description !== undefined) {
      if (
        input.description !== null
        && input.description.length > MAX_DESCRIPTION_LENGTH
      ) {
        throw new ApplicationError(
          `Task description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`,
          'BAD_USER_INPUT',
          'description',
        );
      }
    }
    if (input.status !== undefined) {
      if (!isTaskStatus(input.status)) {
        throw new ApplicationError(
          'Invalid task status.',
          'BAD_USER_INPUT',
          'status',
        );
      }
    }
    if (input.priority !== undefined) {
      if (!isTaskPriority(input.priority)) {
        throw new ApplicationError(
          'Invalid task priority.',
          'BAD_USER_INPUT',
          'priority',
        );
      }
    }
    if (input.dueDate !== undefined) {
      if (
        input.dueDate !== null
        && (!(input.dueDate instanceof Date) || Number.isNaN(input.dueDate.getTime()))
      ) {
        throw new ApplicationError(
          'Invalid task due date.',
          'BAD_USER_INPUT',
          'dueDate',
        );
      }
    }
  }
}
