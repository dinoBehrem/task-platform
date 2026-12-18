import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApplicationError } from '../src/application/errors/application-error.js';
import { UpdateTaskCommand } from '../src/application/tasks/commands/update-task.js';
import type { TaskRepository } from '../src/application/tasks/task.repository.js';
import type { Task } from '../src/domain/tasks/task.js';

test('returns a field-specific error for an overlong update title', async () => {
  const task: Task = {
    _id: 'task-1',
    projectId: 'project-1',
    title: 'Original title',
    description: null,
    labels: [],
    status: 'TODO',
    priority: 'MEDIUM',
    dueDate: null,
    createdAt: new Date(),
  };
  const repository = {
    findById: async () => task,
    update: async (updatedTask: Task) => updatedTask,
  } as TaskRepository;
  const command = new UpdateTaskCommand(repository);

  await assert.rejects(
    command.execute(task._id, { title: 'x'.repeat(201) }),
    (error: unknown) => (
      error instanceof ApplicationError
      && error.code === 'BAD_USER_INPUT'
      && error.field === 'title'
    ),
  );
});
