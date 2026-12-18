import { ApplicationError } from '../errors/application-error.js';

export interface TaskCursorPayload {
  sortField: 'DUE_DATE' | 'PRIORITY' | 'CREATED_AT';
  sortDirection: 'ASC' | 'DESC';
  sortValue: string | number | null;
  id: string;
}

export function encodeTaskCursor(payload: TaskCursorPayload): string {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64');
}

export function decodeTaskCursor(cursor: string): TaskCursorPayload {
  try {
    const payload = JSON.parse(
      Buffer.from(cursor, 'base64').toString('utf8'),
    ) as Partial<TaskCursorPayload>;

    if (
      !['DUE_DATE', 'PRIORITY', 'CREATED_AT'].includes(payload.sortField ?? '')
      || !['ASC', 'DESC'].includes(payload.sortDirection ?? '')
      || !(
        payload.sortValue === null
        || typeof payload.sortValue === 'string'
        || typeof payload.sortValue === 'number'
      )
      || typeof payload.id !== 'string'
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
