import type {
  TaskRepository,
  TaskStatusCount,
} from '../task.repository.js';

export class GetTaskStatusCountsQuery {
  constructor(private readonly repository: TaskRepository) {}

  execute(projectId: string): Promise<TaskStatusCount[]> {
    return this.repository.countByStatusForProject(projectId);
  }
}
