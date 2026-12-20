import { afterAll, beforeAll, expect, test } from 'vitest';
import { ApolloServer } from '@apollo/server';
import { ApplicationError } from '../src/application/errors/application-error.js';
import { DeleteTaskCommand } from '../src/application/tasks/commands/delete-task.js';
import { UpdateTaskCommand } from '../src/application/tasks/commands/update-task.js';
import type { TaskRepository } from '../src/application/tasks/task.repository.js';
import { GetTaskQuery } from '../src/application/tasks/queries/get-task.js';
import type { TaskContext } from '../src/graphql/context.js';
import { resolvers } from '../src/graphql/resolvers/index.js';
import { typeDefs } from '../src/graphql/schema.js';

const repository = {
  findById: async () => null,
  delete: async () => false,
} as TaskRepository;

const context = {
  getTask: new GetTaskQuery(repository),
  updateTask: new UpdateTaskCommand(repository),
  deleteTask: new DeleteTaskCommand(repository),
} as TaskContext;

let server: ApolloServer<TaskContext>;

beforeAll(async () => {
  server = new ApolloServer<TaskContext>({
    typeDefs,
    resolvers,
  });
  await server.start();
});

afterAll(async () => {
  await server.stop();
});

test('task(id) returns null for an unknown task', async () => {
  const response = await server.executeOperation(
    {
      query: `
        query Task($id: ID!) {
          task(id: $id) {
            id
          }
        }
      `,
      variables: { id: 'missing-task' },
    },
    { contextValue: context },
  );

  expect(response.body.kind).toBe('single');
  if (response.body.kind !== 'single') {
    return;
  }

  expect(response.body.singleResult.data?.task).toBeNull();
  expect(response.body.singleResult.errors).toBeUndefined();
});

for (const operation of [
  {
    name: 'updateTask',
    query: `
      mutation UpdateTask($id: ID!) {
        updateTask(id: $id, input: { title: "Updated" }) {
          id
        }
      }
    `,
  },
  {
    name: 'deleteTask',
    query: `
      mutation DeleteTask($id: ID!) {
        deleteTask(id: $id)
      }
    `,
  },
]) {
  test(`${operation.name} returns NOT_FOUND for an unknown task`, async () => {
    const response = await server.executeOperation(
      {
        query: operation.query,
        variables: { id: 'missing-task' },
      },
      { contextValue: context },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind !== 'single') {
      return;
    }

    const error = response.body.singleResult.errors?.[0];
    expect(error?.extensions.code).toBe('NOT_FOUND');
    expect(error?.extensions.field).toBeUndefined();
  });
}

test('update and delete commands throw ApplicationError for unknown tasks', async () => {
  const update = new UpdateTaskCommand(repository);
  const remove = new DeleteTaskCommand(repository);

  for (const operation of [
    update.execute('missing-task', { title: 'Updated' }),
    remove.execute('missing-task'),
  ]) {
    try {
      await operation;
      throw new Error('Expected operation to reject.');
    } catch (error) {
      expect(error).toBeInstanceOf(ApplicationError);
      expect((error as ApplicationError).code).toBe('NOT_FOUND');
      expect((error as ApplicationError).field).toBeUndefined();
    }
  }
});
