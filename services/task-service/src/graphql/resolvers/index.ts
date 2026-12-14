import { GraphQLError } from 'graphql';
import { ApplicationError } from '../../application/errors/application-error.js';
import type { TaskContext } from '../context.js';
import { dateTimeScalar } from '../scalars/date-time.scalar.js';
import type { CreateTaskInput } from '../../application/tasks/commands/create-task.js';
import type { UpdateTaskInput } from '../../application/tasks/commands/update-task.js';
import type { Task } from '../../domain/tasks/task.js';
import type {
  TaskFilters,
  TaskSort,
} from '../../application/tasks/task.repository.js';

function toGraphQLError(error: unknown): never {
  if (error instanceof ApplicationError) {
    throw new GraphQLError(error.message, {
      extensions: { code: error.code },
    });
  }
  throw error;
}

export const resolvers = {
  DateTime: dateTimeScalar,
  Task: {
    id: (task: Task) => task._id,
  },
  Query: {
    tasks: (
      _parent: unknown,
      {
        projectId,
        filters,
        sort,
      }: {
        projectId: string;
        filters?: TaskFilters;
        sort?: TaskSort;
      },
      context: TaskContext,
    ) => context.getTasks.execute(projectId, filters, sort),
    taskCountsByStatus: (
      _parent: unknown,
      { projectId }: { projectId: string },
      context: TaskContext,
    ) => context.getTaskStatusCounts.execute(projectId),
    task: (
      _parent: unknown,
      { id }: { id: string },
      context: TaskContext,
    ) => context.getTask.execute(id),
  },
  Mutation: {
    createTask: async (
      _parent: unknown,
      { input }: { input: CreateTaskInput },
      context: TaskContext,
    ) => {
      try {
        return await context.createTask.execute(input);
      } catch (error) {
        return toGraphQLError(error);
      }
    },
    updateTask: async (
      _parent: unknown,
      { id, input }: { id: string; input: UpdateTaskInput },
      context: TaskContext,
    ) => {
      try {
        return await context.updateTask.execute(id, input);
      } catch (error) {
        return toGraphQLError(error);
      }
    },
    deleteTask: (
      _parent: unknown,
      { id }: { id: string },
      context: TaskContext,
    ) => context.deleteTask.execute(id),
  },
};
