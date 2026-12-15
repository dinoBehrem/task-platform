import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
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

before(async () => {
  server = new ApolloServer<TaskContext>({
    typeDefs,
    resolvers,
  });
  await server.start();
});

after(async () => {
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

  assert.equal(response.body.kind, 'single');
  if (response.body.kind !== 'single') {
    return;
  }

  assert.equal(response.body.singleResult.data?.task, null);
  assert.equal(response.body.singleResult.errors, undefined);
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

    assert.equal(response.body.kind, 'single');
    if (response.body.kind !== 'single') {
      return;
    }

    const error = response.body.singleResult.errors?.[0];
    assert.equal(error?.extensions.code, 'NOT_FOUND');
    assert.equal(error?.extensions.field, undefined);
  });
}

test('update and delete commands throw ApplicationError for unknown tasks', async () => {
  const update = new UpdateTaskCommand(repository);
  const remove = new DeleteTaskCommand(repository);

  await assert.rejects(
    update.execute('missing-task', { title: 'Updated' }),
    (error: unknown) => (
      error instanceof ApplicationError
      && error.code === 'NOT_FOUND'
      && error.field === undefined
    ),
  );
  await assert.rejects(
    remove.execute('missing-task'),
    (error: unknown) => (
      error instanceof ApplicationError
      && error.code === 'NOT_FOUND'
      && error.field === undefined
    ),
  );
});
