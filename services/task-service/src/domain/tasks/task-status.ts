export const taskStatuses = ['TODO', 'IN_PROGRESS', 'DONE'] as const;

export type TaskStatus = (typeof taskStatuses)[number];

export function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === 'string'
    && (taskStatuses as readonly string[]).includes(value);
}
