export interface Task {
  id: string;
  projectId: string;
  title: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string;
}

export const tasks: Task[] = [
  {
    id: 'task-1',
    projectId: 'project-1',
    title: 'Set up the task service',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    createdAt: '2026-12-07T09:00:00.000Z',
  },
  {
    id: 'task-2',
    projectId: 'project-1',
    title: 'Draft the GraphQL schema',
    status: 'TODO',
    priority: 'MEDIUM',
    createdAt: '2026-12-07T09:30:00.000Z',
  },
  {
    id: 'task-3',
    projectId: 'project-2',
    title: 'Review project requirements',
    status: 'DONE',
    priority: 'LOW',
    createdAt: '2026-12-06T15:00:00.000Z',
  },
];
