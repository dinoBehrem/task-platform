import { randomUUID } from 'node:crypto';
import { GraphQLError } from 'graphql';
import { tasks, type Task } from '../data/tasks.js';

type CreateTaskInput = Omit<Task, 'id' | 'createdAt'>;

type UpdateTaskInput = {
  title?: string | null;
  status?: Task['status'] | null;
  priority?: Task['priority'] | null;
};

export const resolvers = {
  Query: {
    tasks: (_parent: unknown, { projectId }: { projectId: string }): Task[] =>
      tasks.filter((task) => task.projectId === projectId),
    task: (_parent: unknown, { id }: { id: string }): Task | null =>
      tasks.find((task) => task.id === id) ?? null,
  },
  Mutation: {
    createTask: (_parent: unknown, { input }: { input: CreateTaskInput }): Task => {
      const task: Task = {
        ...input,
        id: randomUUID(),
        createdAt: new Date().toISOString(),
      };

      tasks.push(task);
      return task;
    },
    updateTask: (
      _parent: unknown,
      { id, input }: { id: string; input: UpdateTaskInput },
    ): Task | null => {
      const task = tasks.find((currentTask) => currentTask.id === id);
      if (!task) {
        return null;
      }

      if (input.title === null || input.status === null || input.priority === null) {
        throw new GraphQLError('Task fields cannot be null when updating.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      if (input.title !== undefined) {
        task.title = input.title;
      }
      if (input.status !== undefined) {
        task.status = input.status;
      }
      if (input.priority !== undefined) {
        task.priority = input.priority;
      }

      return task;
    },
    deleteTask: (_parent: unknown, { id }: { id: string }): boolean => {
      const taskIndex = tasks.findIndex((task) => task.id === id);
      if (taskIndex === -1) {
        return false;
      }

      tasks.splice(taskIndex, 1);
      return true;
    },
  },
};
