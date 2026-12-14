import type { TaskRepository } from '../application/tasks/task.repository.js';
import type { ProjectLookup } from '../application/tasks/commands/create-task.js';
import { CreateTaskCommand } from '../application/tasks/commands/create-task.js';
import { UpdateTaskCommand } from '../application/tasks/commands/update-task.js';
import { DeleteTaskCommand } from '../application/tasks/commands/delete-task.js';
import { GetTasksQuery } from '../application/tasks/queries/get-tasks.js';
import { GetTaskStatusCountsQuery } from '../application/tasks/queries/get-task-status-counts.js';
import { GetTaskQuery } from '../application/tasks/queries/get-task.js';

export interface TaskContext {
  createTask: CreateTaskCommand;
  updateTask: UpdateTaskCommand;
  deleteTask: DeleteTaskCommand;
  getTasks: GetTasksQuery;
  getTaskStatusCounts: GetTaskStatusCountsQuery;
  getTask: GetTaskQuery;
}

export function createTaskContext(
  repository: TaskRepository,
  projects: ProjectLookup,
): TaskContext {
  return {
    createTask: new CreateTaskCommand(repository, projects),
    updateTask: new UpdateTaskCommand(repository),
    deleteTask: new DeleteTaskCommand(repository),
    getTasks: new GetTasksQuery(repository),
    getTaskStatusCounts: new GetTaskStatusCountsQuery(repository),
    getTask: new GetTaskQuery(repository),
  };
}
