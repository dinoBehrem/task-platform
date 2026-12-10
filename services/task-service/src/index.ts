import type { Server } from 'node:http';
import type { ApolloServer } from '@apollo/server';
import { createApp } from './app.js';
import { environment } from './config/environment.js';
import { createTaskContext } from './graphql/context.js';
import type { TaskContext } from './graphql/context.js';
import { mongoClient } from './infrastructure/mongodb/client.js';
import { ensureTasksCollection } from './infrastructure/mongodb/collections.js';
import { MongoTaskRepository } from './infrastructure/mongodb/task.repository.js';
import { ProjectServiceClient } from './infrastructure/project-service/project.client.js';

await mongoClient.connect();

const database = mongoClient.db();
await ensureTasksCollection(database);
const repository = new MongoTaskRepository(database);
const context = createTaskContext(repository, new ProjectServiceClient());

let server: ApolloServer<TaskContext>;
let httpServer: Server;
try {
  const appResult = await createApp(context);
  server = appResult.server;
  httpServer = appResult.app.listen(environment.port, '0.0.0.0', () => {
    console.info(
      `Task Service GraphQL endpoint listening on port ${environment.port}`,
    );
  });
} catch (error) {
  await mongoClient.close();
  throw error;
}

let shuttingDown = false;

const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;

  console.info(`Received ${signal}; shutting down Task Service.`);

  try {
    await new Promise<void>((resolve, reject) => {
      httpServer.close((error) => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
      httpServer.closeAllConnections();
    });

    await server.stop();
  } finally {
    await mongoClient.close();
  }
};

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    void shutdown(signal).catch((error: unknown) => {
      console.error('Failed to shut down Task Service cleanly.', error);
      process.exitCode = 1;
    });
  });
}
