import { inject, Injectable } from '@angular/core';
import { Apollo, gql } from 'apollo-angular';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  CreateTaskInput,
  Task,
  TaskFilters,
  TaskSort,
  UpdateTaskInput
} from '../../domain/models/task.model';

interface TasksData {
  tasks: {
    nodes: Task[];
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
  };
}

export interface TaskPage {
  nodes: Task[];
  pageInfo: {
    hasNextPage: boolean;
    endCursor: string | null;
  };
}

interface CreateTaskData {
  createTask: Task;
}

interface UpdateTaskData {
  updateTask: Task | null;
}

interface DeleteTaskData {
  deleteTask: boolean;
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
  query GetTasks(
    $projectId: ID!
    $first: Int!
    $after: String
    $filters: TaskFilters
    $sort: TaskSort
  ) {
    tasks(projectId: $projectId, first: $first, after: $after, filters: $filters, sort: $sort) {
      nodes {
        ...TaskFields
      }
      pageInfo {
        hasNextPage
        endCursor
      }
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

const UPDATE_TASK = gql`
  mutation UpdateTask($id: ID!, $input: UpdateTaskInput!) {
    updateTask(id: $id, input: $input) {
      ...TaskFields
    }
  }
  ${TASK_FIELDS}
`;

const DELETE_TASK = gql`
  mutation DeleteTask($id: ID!) {
    deleteTask(id: $id)
  }
`;

@Injectable({ providedIn: 'root' })
export class TasksApiService {
  private readonly apollo = inject(Apollo);

  getTasks(
    projectId: string,
    filters?: TaskFilters,
    sort?: TaskSort,
  ): Observable<Task[]> {
    return this.getTasksPage(projectId, filters, sort).pipe(
      map(page => page.nodes)
    );
  }

  getTasksPage(
    projectId: string,
    filters?: TaskFilters,
    sort?: TaskSort,
    first = 20,
    after?: string,
  ): Observable<TaskPage> {
    return this.apollo
      .query<TasksData, {
        projectId: string;
        first: number;
        after?: string;
        filters?: TaskFilters;
        sort?: TaskSort;
      }>({
        query: GET_TASKS,
        variables: { projectId, first, after, filters, sort },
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

  updateTask(id: string, input: UpdateTaskInput): Observable<Task | null> {
    return this.apollo
      .mutate<UpdateTaskData, { id: string; input: UpdateTaskInput }>({
        mutation: UPDATE_TASK,
        variables: { id, input }
      })
      .pipe(map(result => {
        if (!result.data) {
          throw new Error('The task service returned no update result.');
        }

        return result.data.updateTask;
      }));
  }

  deleteTask(id: string): Observable<boolean> {
    return this.apollo
      .mutate<DeleteTaskData, { id: string }>({
        mutation: DELETE_TASK,
        variables: { id }
      })
      .pipe(map(result => {
        if (!result.data) {
          throw new Error('The task service returned no delete result.');
        }

        return result.data.deleteTask;
      }));
  }
}
