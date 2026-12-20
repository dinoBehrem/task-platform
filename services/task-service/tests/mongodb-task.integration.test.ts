import { ApolloServer } from '@apollo/server';
import { MongoDBContainer, type StartedMongoDBContainer } from '@testcontainers/mongodb';
import { MongoClient } from 'mongodb';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { createTaskContext, type TaskContext } from '../src/graphql/context.js';
import { resolvers } from '../src/graphql/resolvers/index.js';
import { typeDefs } from '../src/graphql/schema.js';
import { ensureTasksCollection } from '../src/infrastructure/mongodb/collections.js';
import { MongoTaskRepository } from '../src/infrastructure/mongodb/task.repository.js';
import { createProjectLookupStub } from './stubs/project-lookup.stub.js';

let container: StartedMongoDBContainer;
let mongoClient: MongoClient;
let server: ApolloServer<TaskContext>;

beforeAll(async () => {
  container = await new MongoDBContainer('mongo:7.0').start();
  const connectionString = `${container.getConnectionString()}?directConnection=true`;
  mongoClient = new MongoClient(connectionString);
  await mongoClient.connect();

  const database = mongoClient.db('task_service_test');
  await ensureTasksCollection(database);

  server = new ApolloServer<TaskContext>({
    typeDefs,
    resolvers,
  });
  await server.start();
}, 120_000);

afterAll(async () => {
  await server?.stop();
  await mongoClient?.close();
  await container?.stop();
});

test('createTask persists a task that tasks returns', async () => {
  const repository = new MongoTaskRepository(mongoClient.db('task_service_test'));
  const context = createTaskContext(
    repository,
    createProjectLookupStub(['project-1']),
  );

  const createResponse = await server.executeOperation(
    {
      query: `
        mutation CreateTask($input: CreateTaskInput!) {
          createTask(input: $input) {
            id
            projectId
            title
            status
            priority
          }
        }
      `,
      variables: {
        input: {
          projectId: 'project-1',
          title: 'Container task',
          status: 'TODO',
          priority: 'MEDIUM',
        },
      },
    },
    { contextValue: context },
  );

  expect(createResponse.body.kind).toBe('single');
  if (createResponse.body.kind !== 'single') {
    return;
  }

  expect(createResponse.body.singleResult.errors).toBeUndefined();
  expect(createResponse.body.singleResult.data?.createTask).toMatchObject({
    projectId: 'project-1',
    title: 'Container task',
    status: 'TODO',
    priority: 'MEDIUM',
  });

  const tasksResponse = await server.executeOperation(
    {
      query: `
        query Tasks($projectId: ID!) {
          tasks(projectId: $projectId, first: 10) {
            nodes {
              id
              projectId
              title
              status
              priority
            }
          }
        }
      `,
      variables: { projectId: 'project-1' },
    },
    { contextValue: context },
  );

  expect(tasksResponse.body.kind).toBe('single');
  if (tasksResponse.body.kind !== 'single') {
    return;
  }

  expect(tasksResponse.body.singleResult.errors).toBeUndefined();
  const tasksData = tasksResponse.body.singleResult.data as {
    tasks: { nodes: unknown[] };
  };
  expect(tasksData.tasks.nodes).toEqual([
    expect.objectContaining({
      projectId: 'project-1',
      title: 'Container task',
      status: 'TODO',
      priority: 'MEDIUM',
    }),
  ]);
}, 120_000);
