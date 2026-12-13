import { inject, Injectable } from '@angular/core';
import { Apollo, gql } from 'apollo-angular';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CreateTaskInput, Task } from '../../domain/models/task.model';

interface TasksData {
  tasks: Task[];
}

interface CreateTaskData {
  createTask: Task;
}

const TASK_FIELDS = gql`
  fragment TaskFields on Task {
    id
    projectId
    title
    description
    labels
    status
    priority
    dueDate
    createdAt
  }
`;

const GET_TASKS = gql`
  query GetTasks($projectId: ID!) {
    tasks(projectId: $projectId) {
      ...TaskFields
    }
  }
  ${TASK_FIELDS}
`;

const CREATE_TASK = gql`
  mutation CreateTask($input: CreateTaskInput!) {
    createTask(input: $input) {
      ...TaskFields
    }
  }
  ${TASK_FIELDS}
`;

@Injectable({ providedIn: 'root' })
export class TasksApiService {
  private readonly apollo = inject(Apollo);

  getTasks(projectId: string): Observable<Task[]> {
    return this.apollo
      .query<TasksData, { projectId: string }>({
        query: GET_TASKS,
        variables: { projectId },
        fetchPolicy: 'network-only'
      })
      .pipe(map(result => {
        if (!result.data) {
          throw new Error('The task service returned no tasks.');
        }

        return result.data.tasks;
      }));
  }

  createTask(input: CreateTaskInput): Observable<Task> {
    return this.apollo
      .mutate<CreateTaskData, { input: CreateTaskInput }>({
        mutation: CREATE_TASK,
        variables: { input }
      })
      .pipe(map(result => {
        if (!result.data) {
          throw new Error('The task service returned no task.');
        }

        return result.data.createTask;
      }));
  }
}
