export const taskPriorities = ['LOW', 'MEDIUM', 'HIGH'] as const;

export type TaskPriority = (typeof taskPriorities)[number];

export function isTaskPriority(value: unknown): value is TaskPriority {
  return typeof value === 'string'
    && (taskPriorities as readonly string[]).includes(value);
}
