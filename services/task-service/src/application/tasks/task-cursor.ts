import { ApplicationError } from '../errors/application-error.js';

export interface TaskCursorPayload {
  sortField: 'CREATED_AT';
  sortDirection: 'DESC';
  sortValue: string;
  id: string;
}

export function encodeTaskCursor(payload: TaskCursorPayload): string {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

export function decodeTaskCursor(cursor: string): TaskCursorPayload {
  try {
    const payload = JSON.parse(
      Buffer.from(cursor, 'base64url').toString('utf8'),
    ) as Partial<TaskCursorPayload>;

    if (
      payload.sortField !== 'CREATED_AT'
      || payload.sortDirection !== 'DESC'
      || typeof payload.sortValue !== 'string'
      || typeof payload.id !== 'string'
      || Number.isNaN(Date.parse(payload.sortValue))
    ) {
      throw new Error('Invalid cursor payload.');
    }

    return payload as TaskCursorPayload;
  } catch {
    throw new ApplicationError(
      'Task cursor is invalid.',
      'BAD_USER_INPUT',
      'after',
    );
  }
}
