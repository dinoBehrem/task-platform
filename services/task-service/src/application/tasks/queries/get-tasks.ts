import type { Task } from '../../../domain/tasks/task.js';
import type {
  TaskFilters,
  TaskRepository,
  TaskSort,
} from '../task.repository.js';
import { encodeTaskCursor } from '../task-cursor.js';

export interface TaskConnection {
  nodes: Task[];
  pageInfo: {
    hasNextPage: boolean;
    endCursor: string | null;
  };
}

const MAX_PAGE_SIZE = 50;

export class GetTasksQuery {
  constructor(private readonly repository: TaskRepository) {}

  async execute(
    projectId: string,
    first: number,
    after?: string,
    filters?: TaskFilters,
    sort?: TaskSort,
  ): Promise<TaskConnection> {
    const pageSize = Math.min(Math.max(first, 1), MAX_PAGE_SIZE);
    const tasks = await this.repository.findPageByProject(
      projectId,
      filters,
      sort,
      pageSize + 1,
      after,
    );
    const hasNextPage = tasks.length > pageSize;
    const nodes = tasks.slice(0, pageSize);
    const lastTask = nodes.at(-1);

    return {
      nodes,
      pageInfo: {
        hasNextPage,
        endCursor: lastTask
          ? encodeTaskCursor({
              sortField: 'CREATED_AT',
              sortDirection: 'DESC',
              sortValue: lastTask.createdAt.toISOString(),
              id: lastTask._id,
            })
          : null,
      },
    };
  }
}
