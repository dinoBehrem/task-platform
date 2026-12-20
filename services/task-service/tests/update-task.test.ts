import { expect, test } from 'vitest';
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
  } as unknown as TaskRepository;
  const command = new UpdateTaskCommand(repository);

  await expect(command.execute(task._id, { title: 'x'.repeat(201) })).rejects.toMatchObject({
    code: 'BAD_USER_INPUT',
    field: 'title',
  });
});

test('returns a field-specific error for an overlong update description', async () => {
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
  } as unknown as TaskRepository;
  const command = new UpdateTaskCommand(repository);

  await expect(command.execute(task._id, { description: 'x'.repeat(1_001) })).rejects.toMatchObject({
    code: 'BAD_USER_INPUT',
    field: 'description',
  });
});
