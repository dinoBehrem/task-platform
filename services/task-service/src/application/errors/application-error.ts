export type ApplicationErrorCode =
  | 'BAD_USER_INPUT'
  | 'NOT_FOUND'
  | 'DEPENDENCY_ERROR';

export class ApplicationError extends Error {
  constructor(
    message: string,
    readonly code: ApplicationErrorCode,
    readonly field?: string,
  ) {
    super(message);
    this.name = 'ApplicationError';
  }
}
