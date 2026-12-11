import express from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';
import { typeDefs } from './graphql/schema.js';
import { resolvers } from './graphql/resolvers/index.js';
import type { TaskContext } from './graphql/context.js';

export async function createApp(context: TaskContext) {
  const app = express();
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    stopOnTerminationSignals: false,
  });

  await server.start();

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'healthy' });
  });

  app.use(
    '/graphql',
    express.json(),
    expressMiddleware(server, {
      context: async () => context,
    }),
  );

  return { app, server };
}
