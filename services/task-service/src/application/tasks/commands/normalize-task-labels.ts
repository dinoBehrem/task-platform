import { ApplicationError } from '../../errors/application-error.js';

export function normalizeTaskLabels(labels: readonly string[]): string[] {
  const normalized = labels.map((label) => label.trim());
  if (normalized.some((label) => label.length === 0)) {
    throw new ApplicationError(
      'Task labels cannot be empty.',
      'BAD_USER_INPUT',
      'labels',
    );
  }
  return normalized;
}
