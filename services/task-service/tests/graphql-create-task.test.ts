import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { ApolloServer } from '@apollo/server';
import { typeDefs } from '../src/graphql/schema.js';
import { resolvers } from '../src/graphql/resolvers/index.js';
import type { TaskContext } from '../src/graphql/context.js';

const baseInput = {
  projectId: 'project-1',
  title: 'A task',
  status: 'TODO',
  priority: 'MEDIUM',
};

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

test('returns BAD_USER_INPUT with the field for an overlong title', async () => {
  let commandWasCalled = false;
  const context = {
    createTask: {
      execute: async () => {
        commandWasCalled = true;
        throw new Error('The command should not be called.');
      },
    },
  } as unknown as TaskContext;

  const response = await server.executeOperation(
    {
      query: `
        mutation CreateTask($input: CreateTaskInput!) {
          createTask(input: $input) {
            id
          }
        }
      `,
      variables: {
        input: {
          ...baseInput,
          title: 'x'.repeat(201),
        },
      },
    },
    { contextValue: context },
  );

  assert.equal(commandWasCalled, false);
  assert.equal(response.body.kind, 'single');
  if (response.body.kind !== 'single') {
    return;
  }

  assert.equal(response.body.singleResult.errors?.[0]?.extensions.code, 'BAD_USER_INPUT');
  assert.equal(response.body.singleResult.errors?.[0]?.extensions.field, 'title');
});

test('returns BAD_USER_INPUT with the field for an overlong description', async () => {
  const context = {
    createTask: {
      execute: async () => {
        throw new Error('The command should not be called.');
      },
    },
  } as unknown as TaskContext;

  const response = await server.executeOperation(
    {
      query: `
        mutation CreateTask($input: CreateTaskInput!) {
          createTask(input: $input) {
            id
          }
        }
      `,
      variables: {
        input: {
          ...baseInput,
          description: 'x'.repeat(1_001),
        },
      },
    },
    { contextValue: context },
  );

  assert.equal(response.body.kind, 'single');
  if (response.body.kind !== 'single') {
    return;
  }

  assert.equal(response.body.singleResult.errors?.[0]?.extensions.code, 'BAD_USER_INPUT');
  assert.equal(response.body.singleResult.errors?.[0]?.extensions.field, 'description');
});

