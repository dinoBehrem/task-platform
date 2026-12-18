import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DataTableColumn, DataTableComponent } from '../../../../../shared/components/data-table/data-table.component';
import {
  Task,
  TaskPriority,
  TaskSortDirection,
  TaskSortField,
  TaskStatus
} from '../../../domain/models/task.model';
import { TasksApiService } from '../../../infrastructure/api/tasks-api.service';

type TaskTableRow = Task & {
  descriptionText: string;
  labelsText: string;
  dueDateText: string;
  createdAtText: string;
};

interface GraphQLFieldError {
  message: string;
  extensions?: Record<string, unknown>;
}

interface GraphQLResponseError {
  message: string;
  errors: readonly GraphQLFieldError[];
}

@Component({
  selector: 'app-project-tasks',
  standalone: true,
  imports: [DataTableComponent, ReactiveFormsModule, RouterLink],
  templateUrl: './project-tasks.component.html',
  styleUrl: './project-tasks.component.css'
})
export class ProjectTasksComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly formBuilder = inject(FormBuilder);
  private readonly tasksApi = inject(TasksApiService);

  readonly projectId = this.route.snapshot.paramMap.get('projectId') ?? '';
  readonly tasks = signal<Task[]>([]);
  readonly tableRows = computed<TaskTableRow[]>(() =>
    this.tasks().map(task => ({
      ...task,
      descriptionText: task.description || '-',
      labelsText: task.labels.join(', ') || '-',
      dueDateText: task.dueDate
        ? new Date(task.dueDate).toLocaleDateString()
        : '-',
      createdAtText: new Date(task.createdAt).toLocaleString()
    }))
  );
  readonly columns: DataTableColumn<TaskTableRow>[] = [
    { key: 'title', label: 'Title' },
    { key: 'descriptionText', label: 'Description' },
    { key: 'status', label: 'Status' },
    { key: 'priority', label: 'Priority' },
    { key: 'labelsText', label: 'Labels' },
    { key: 'dueDateText', label: 'Due date' },
    { key: 'createdAtText', label: 'Created' }
  ];
  readonly loading = signal(true);
  readonly loadingMore = signal(false);
  readonly hasNextPage = signal(false);
  private readonly endCursor = signal<string | null>(null);
  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);
  readonly formError = signal<string | null>(null);
  readonly taskForm = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', Validators.maxLength(1_000)],
    labels: [''],
    status: 'TODO' as TaskStatus,
    priority: 'MEDIUM' as TaskPriority,
    dueDate: ''
  });
  readonly filterForm = this.formBuilder.nonNullable.group({
    status: '' as TaskStatus | '',
    priority: '' as TaskPriority | '',
    label: '',
    sortField: 'CREATED_AT' as TaskSortField,
    sortDirection: 'DESC' as TaskSortDirection
  });

  ngOnInit(): void {
    if (!this.projectId) {
      this.error.set('A project ID is required.');
      this.loading.set(false);
      return;
    }

    this.loadTasks();
  }

  loadTasks(): void {
    this.loading.set(true);
    this.error.set(null);

    const filters = this.filterForm.getRawValue();
    this.tasksApi.getTasksPage(
      this.projectId,
      {
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.priority ? { priority: filters.priority } : {}),
        ...(filters.label.trim() ? { label: filters.label.trim() } : {})
      },
      {
        field: filters.sortField,
        direction: filters.sortDirection
      }
    ).subscribe({
      next: page => {
        this.tasks.set(page.nodes);
        this.hasNextPage.set(page.pageInfo.hasNextPage);
        this.endCursor.set(page.pageInfo.endCursor);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load tasks.');
        this.loading.set(false);
      }
    });
  }

  loadMore(): void {
    const cursor = this.endCursor();
    if (!cursor || this.loadingMore()) {
      return;
    }

    const filters = this.filterForm.getRawValue();
    this.loadingMore.set(true);
    this.tasksApi.getTasksPage(
      this.projectId,
      {
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.priority ? { priority: filters.priority } : {}),
        ...(filters.label.trim() ? { label: filters.label.trim() } : {})
      },
      {
        field: filters.sortField,
        direction: filters.sortDirection
      },
      20,
      cursor
    ).subscribe({
      next: page => {
        this.tasks.update(tasks => [...tasks, ...page.nodes]);
        this.hasNextPage.set(page.pageInfo.hasNextPage);
        this.endCursor.set(page.pageInfo.endCursor);
        this.loadingMore.set(false);
      },
      error: () => {
        this.error.set('Could not load more tasks.');
        this.loadingMore.set(false);
      }
    });
  }

  createTask(): void {
    this.formError.set(null);
    this.clearServerErrors();
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const value = this.taskForm.getRawValue();
    const labels = value.labels
      .split(',')
      .map(label => label.trim())
      .filter(Boolean);

    this.submitting.set(true);
    this.tasksApi.createTask({
      projectId: this.projectId,
      title: value.title,
      description: value.description || null,
      labels,
      status: value.status,
      priority: value.priority,
      dueDate: value.dueDate || null
    }).subscribe({
      next: task => {
        this.tasks.update(tasks => [task, ...tasks]);
        this.taskForm.reset({
          title: '',
          description: '',
          labels: '',
          status: 'TODO',
          priority: 'MEDIUM',
          dueDate: ''
        });
        this.submitting.set(false);
      },
      error: (error: unknown) => {
        this.applyServerErrors(error);
        this.submitting.set(false);
      }
    });
  }

  private applyServerErrors(error: unknown): void {
    if (!this.isGraphQLResponseError(error)) {
      this.formError.set('Could not create task.');
      return;
    }

    const fieldErrors = error.errors.flatMap(graphQLError => {
      const field = graphQLError.extensions?.['field'];
      return typeof field === 'string'
        && Object.prototype.hasOwnProperty.call(this.taskForm.controls, field)
        ? [{ field, message: graphQLError.message }]
        : [];
    });

    if (fieldErrors.length === 0) {
      this.formError.set(error.message || 'Could not create task.');
      return;
    }

    for (const fieldError of fieldErrors) {
      const field = fieldError.field as keyof typeof this.taskForm.controls;
      const control = this.taskForm.controls[field];
      control.setErrors({
        ...control.errors,
        server: fieldError.message
      });
      control.markAsTouched();
    }
  }

  private clearServerErrors(): void {
    for (const control of Object.values(this.taskForm.controls)) {
      if (!control.hasError('server')) {
        continue;
      }

      const errors = { ...control.errors };
      delete errors['server'];
      control.setErrors(Object.keys(errors).length > 0 ? errors : null);
    }
  }

  private isGraphQLResponseError(error: unknown): error is GraphQLResponseError {
    if (!error || typeof error !== 'object') {
      return false;
    }

    const candidate = error as Partial<GraphQLResponseError>;
    return typeof candidate.message === 'string'
      && Array.isArray(candidate.errors);
  }
}
