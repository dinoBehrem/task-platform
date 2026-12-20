import { expect, test } from 'vitest';
import { GetTasksQuery } from '../src/application/tasks/queries/get-tasks.js';
import type { TaskRepository } from '../src/application/tasks/task.repository.js';
import type { Task } from '../src/domain/tasks/task.js';
import { decodeTaskCursor } from '../src/application/tasks/task-cursor.js';

const tasks: Task[] = [
  {
    _id: 'task-1',
    projectId: 'project-1',
    title: 'One',
    description: null,
    labels: [],
    status: 'TODO',
    priority: 'MEDIUM',
    dueDate: null,
    createdAt: new Date('2026-01-03T00:00:00Z'),
  },
  {
    _id: 'task-2',
    projectId: 'project-1',
    title: 'Two',
    description: null,
    labels: [],
    status: 'TODO',
    priority: 'MEDIUM',
    dueDate: null,
    createdAt: new Date('2026-01-02T00:00:00Z'),
  },
  {
    _id: 'task-3',
    projectId: 'project-1',
    title: 'Three',
    description: null,
    labels: [],
    status: 'TODO',
    priority: 'MEDIUM',
    dueDate: null,
    createdAt: new Date('2026-01-01T00:00:00Z'),
  },
];

test('task connection requests first + 1 and reports the next page', async () => {
  let requestedLimit = 0;
  const repository = {
    findPageByProject: async (
      _projectId: string,
      _filters: unknown,
      _sort: unknown,
      limit: number,
    ) => {
      requestedLimit = limit;
      return tasks.slice(0, limit);
    },
  } as unknown as TaskRepository;
  const query = new GetTasksQuery(repository);

  const connection = await query.execute('project-1', 2);

  expect(requestedLimit).toBe(3);
  expect(connection.nodes.map((task) => task._id)).toEqual(['task-1', 'task-2']);
  expect(connection.pageInfo.hasNextPage).toBe(true);
  expect(connection.pageInfo.endCursor).toBeTruthy();
  expect(decodeTaskCursor(connection.pageInfo.endCursor!).id).toBe('task-2');
});

test('task page size is capped at 50', async () => {
  let requestedLimit = 0;
  const repository = {
    findPageByProject: async (
      _projectId: string,
      _filters: unknown,
      _sort: unknown,
      limit: number,
    ) => {
      requestedLimit = limit;
      return [];
    },
  } as unknown as TaskRepository;

  await new GetTasksQuery(repository).execute('project-1', 500);

  expect(requestedLimit).toBe(51);
});

test('cursor carries the sort value and task id for stable tie-breaking', async () => {
  const repository = {
    findPageByProject: async () => [tasks[0]],
  } as unknown as TaskRepository;

  const connection = await new GetTasksQuery(repository).execute('project-1', 1);
  const cursor = connection.pageInfo.endCursor;

  expect(cursor).toBeTruthy();
  expect(cursor).toMatch(/^[A-Za-z0-9+/]+={0,2}$/);
  expect(decodeTaskCursor(cursor)).toEqual({
    sortField: 'CREATED_AT',
    sortDirection: 'DESC',
    sortValue: tasks[0].createdAt.toISOString(),
    id: tasks[0]._id,
  });
});
