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
  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);
  readonly formError = signal<string | null>(null);
  readonly taskForm = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    description: [''],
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
    this.tasksApi.getTasks(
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
      next: tasks => {
        this.tasks.set(tasks);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load tasks.');
        this.loading.set(false);
      }
    });
  }

  createTask(): void {
    this.formError.set(null);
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
      error: () => {
        this.formError.set('Could not create task.');
        this.submitting.set(false);
      }
    });
  }
}
