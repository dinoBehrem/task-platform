
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';
import express from 'express';
import { mongoClient } from './data/mongoClient.js';
import { resolvers } from './graphql/resolvers.js';
import { typeDefs } from './graphql/schema.js';

const app = express();

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

await mongoClient.connect();

try {
  await server.start();
} catch (error) {
  await mongoClient.close();
  throw error;
}

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'healthy' });
});

app.use(
  '/graphql',
  express.json(),
  expressMiddleware(server),
);

const port = Number(process.env.PORT ?? 4000);

const httpServer = app.listen(port, '0.0.0.0', () => {
  console.info(
    `Task Service GraphQL endpoint listening on port ${port}`,
  );
});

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
