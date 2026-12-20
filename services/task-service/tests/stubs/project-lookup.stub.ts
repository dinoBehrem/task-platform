import type { ProjectLookup } from '../../src/application/tasks/commands/create-task.js';

export function createProjectLookupStub(projectIds: string[]): ProjectLookup {
  const existingProjectIds = new Set(projectIds);

  return {
    exists: async (projectId: string) => existingProjectIds.has(projectId),
  };
}
