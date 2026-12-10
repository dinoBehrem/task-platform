export interface Environment {
  port: number;
  mongoUri: string;
  projectServiceUrl: string;
}

export const environment: Environment = {
  port: Number(process.env.PORT ?? 4000),
  mongoUri: process.env.MONGODB_URI
    ?? 'mongodb://task-platform-root:d075d5e7a3f241b19ca7ca5691258e7f4a79eadb65d148b0@localhost:27017/taskplatform?authSource=admin',
  projectServiceUrl: process.env.PROJECT_SERVICE_URL
    ?? 'http://localhost:8081',
};
