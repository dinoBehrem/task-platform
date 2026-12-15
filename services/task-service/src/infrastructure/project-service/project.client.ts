import { ApplicationError } from '../../application/errors/application-error.js';
import { environment } from '../../config/environment.js';
import type { ProjectLookup } from '../../application/tasks/commands/create-task.js';

interface ProjectPage {
  items?: Array<{ id: string }>;
  totalCount?: number;
}

const PROJECT_SERVICE_TIMEOUT_MS = 5_000;

export class ProjectServiceClient implements ProjectLookup {
  constructor(private readonly baseUrl = environment.projectServiceUrl) {}

  async exists(projectId: string): Promise<boolean> {
    try {
      for (let page = 1; page <= 100; page += 1) {
        const response = await fetch(
          `${this.baseUrl}/api/projects?page=${page}&pageSize=100`,
          {
            headers: { accept: 'application/json' },
            signal: AbortSignal.timeout(PROJECT_SERVICE_TIMEOUT_MS),
          },
        );

        if (!response.ok) {
          throw new ApplicationError(
            `Project Service returned HTTP ${response.status}.`,
            'DEPENDENCY_ERROR',
          );
        }

        const payload = await response.json() as ProjectPage;
        if (payload.items?.some((project) => project.id === projectId)) {
          return true;
        }

        const totalCount = payload.totalCount ?? 0;
        if (page * 100 >= totalCount) {
          return false;
        }
      }

      return false;
    } catch (error) {
      if (error instanceof ApplicationError) {
        throw error;
      }
      throw new ApplicationError(
        `Project Service could not be reached.`,
        'DEPENDENCY_ERROR',
      );
    }
  }
}
