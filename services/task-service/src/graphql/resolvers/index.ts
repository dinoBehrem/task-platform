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

const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 1_000;

function toGraphQLError(error: unknown): never {
  if (error instanceof ApplicationError) {
    throw new GraphQLError(error.message, {
      extensions: {
        code: error.code,
        ...(error.field ? { field: error.field } : {}),
      },
    });
  }
  throw error;
}

function validateCreateTaskInput(input: CreateTaskInput): void {
  if (!input.projectId.trim()) {
    throw new ApplicationError(
      'Project ID is required.',
      'BAD_USER_INPUT',
      'projectId',
    );
  }
  if (!input.title.trim()) {
    throw new ApplicationError(
      'Task title is required.',
      'BAD_USER_INPUT',
      'title',
    );
  }
  if (input.title.length > MAX_TITLE_LENGTH) {
    throw new ApplicationError(
      `Task title must be ${MAX_TITLE_LENGTH} characters or fewer.`,
      'BAD_USER_INPUT',
      'title',
    );
  }
  if (
    input.description !== undefined
    && input.description !== null
    && input.description.length > MAX_DESCRIPTION_LENGTH
  ) {
    throw new ApplicationError(
      `Task description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`,
      'BAD_USER_INPUT',
      'description',
    );
  }
}

export const resolvers = {
  DateTime: dateTimeScalar,
  Task: {
    id: (task: Task) => task._id,
  },
  Query: {
    tasks: async (
      _parent: unknown,
      {
        projectId,
        first,
        after,
        filters,
        sort,
      }: {
        projectId: string;
        first: number;
        after?: string;
        filters?: TaskFilters;
        sort?: TaskSort;
      },
      context: TaskContext,
    ) => {
      try {
        return await context.getTasks.execute(
          projectId,
          first,
          after,
          filters,
          sort,
        );
      } catch (error) {
        return toGraphQLError(error);
      }
    },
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
        validateCreateTaskInput(input);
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
    deleteTask: async (
      _parent: unknown,
      { id }: { id: string },
      context: TaskContext,
    ) => {
      try {
        return await context.deleteTask.execute(id);
      } catch (error) {
        return toGraphQLError(error);
      }
    },
  },
};
