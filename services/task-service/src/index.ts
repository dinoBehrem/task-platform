import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';
import express from 'express';
import { resolvers } from './graphql/resolvers.js';
import { typeDefs } from './graphql/schema.js';

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

await server.start();

const app = express();
app.use('/graphql', express.json(), expressMiddleware(server));

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  console.info(`Task Service GraphQL endpoint listening on http://localhost:${port}/graphql`);
});
