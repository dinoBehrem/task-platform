import { randomUUID } from 'node:crypto';
import { ApplicationError } from '../../errors/application-error.js';
import type { TaskPriority } from '../../../domain/tasks/task-priority.js';
import { isTaskPriority } from '../../../domain/tasks/task-priority.js';
import type { TaskStatus } from '../../../domain/tasks/task-status.js';
import { isTaskStatus } from '../../../domain/tasks/task-status.js';
import type { Task } from '../../../domain/tasks/task.js';
import type { TaskRepository } from '../task.repository.js';
import { normalizeTaskLabels } from './normalize-task-labels.js';

export interface CreateTaskInput {
  projectId: string;
  title: string;
  description?: string | null;
  labels?: string[];
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date | null;
}

export interface ProjectLookup {
  exists(projectId: string): Promise<boolean>;
}

export class CreateTaskCommand {
  constructor(
    private readonly repository: TaskRepository,
    private readonly projects: ProjectLookup,
  ) {}

  async execute(input: CreateTaskInput): Promise<Task> {
    this.validateInput(input);
    const labels = normalizeTaskLabels(input.labels ?? []);

    if (!await this.projects.exists(input.projectId)) {
      throw new ApplicationError(
        `Project '${input.projectId}' was not found.`,
        'NOT_FOUND',
      );
    }

    return this.repository.create({
      _id: randomUUID(),
      projectId: input.projectId,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      labels,
      status: input.status,
      priority: input.priority,
      dueDate: input.dueDate ?? null,
      createdAt: new Date(),
    });
  }

  private validateInput(input: CreateTaskInput): void {
    if (!input.projectId.trim()) {
      throw new ApplicationError(
        'Project ID is required.',
        'BAD_USER_INPUT',
        'projectId',
      );
    }
    if (!input.title.trim()) {
      throw new ApplicationError(
        'Task title is required.',
        'BAD_USER_INPUT',
        'title',
      );
    }
    if (!isTaskStatus(input.status)) {
      throw new ApplicationError(
        'Invalid task status.',
        'BAD_USER_INPUT',
        'status',
      );
    }
    if (!isTaskPriority(input.priority)) {
      throw new ApplicationError(
        'Invalid task priority.',
        'BAD_USER_INPUT',
        'priority',
      );
    }
    if (
      input.dueDate !== undefined
      && input.dueDate !== null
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
