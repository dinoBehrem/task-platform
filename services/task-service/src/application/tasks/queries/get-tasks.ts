import type { Task } from '../../../domain/tasks/task.js';
import type {
  TaskFilters,
  TaskRepository,
  TaskSort,
} from '../task.repository.js';

export class GetTasksQuery {
  constructor(private readonly repository: TaskRepository) {}

  execute(
    projectId: string,
    filters?: TaskFilters,
    sort?: TaskSort,
  ): Promise<Task[]> {
    return this.repository.findByProject(projectId, filters, sort);
  }
}
