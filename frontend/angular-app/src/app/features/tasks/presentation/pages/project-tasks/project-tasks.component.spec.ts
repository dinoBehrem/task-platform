import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Task } from '../../../domain/models/task.model';
import { TasksApiService } from '../../../infrastructure/api/tasks-api.service';
import { ProjectTasksComponent } from './project-tasks.component';

const task: Task = {
  id: 'task-1',
  projectId: 'project-1',
  title: 'Implement task page',
  description: 'Add the task details',
  labels: ['frontend'],
  status: 'TODO',
  priority: 'HIGH',
  dueDate: '2026-12-20T12:00:00Z',
  createdAt: '2026-12-11T17:00:00Z'
};

describe('ProjectTasksComponent', () => {
  it('loads tasks for the route project', () => {
    const tasksApi = {
      getTasks: jasmine.createSpy().and.returnValue(of([task]))
    };

    TestBed.configureTestingModule({
      imports: [ProjectTasksComponent],
      providers: [
        { provide: TasksApiService, useValue: tasksApi },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'project-1' } } }
        }
      ]
    });

    const fixture = TestBed.createComponent(ProjectTasksComponent);
    fixture.detectChanges();

    expect(tasksApi.getTasks).toHaveBeenCalledWith(
      'project-1',
      {},
      { field: 'CREATED_AT', direction: 'DESC' }
    );
    expect(fixture.nativeElement.textContent).toContain('Implement task page');
  });

  it('loads tasks with filters and sorting', () => {
    const tasksApi = {
      getTasks: jasmine.createSpy().and.returnValue(of([]))
    };

    TestBed.configureTestingModule({
      imports: [ProjectTasksComponent],
      providers: [
        { provide: TasksApiService, useValue: tasksApi },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'project-1' } } }
        }
      ]
    });

    const fixture = TestBed.createComponent(ProjectTasksComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.filterForm.setValue({
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      label: ' frontend ',
      sortField: 'DUE_DATE',
      sortDirection: 'ASC'
    });

    component.loadTasks();

    expect(tasksApi.getTasks).toHaveBeenCalledWith(
      'project-1',
      { status: 'IN_PROGRESS', priority: 'HIGH', label: 'frontend' },
      { field: 'DUE_DATE', direction: 'ASC' }
    );
  });

  it('creates a task with parsed labels and refreshes the list', () => {
    const tasksApi = {
      getTasks: jasmine.createSpy().and.returnValue(of([])),
      createTask: jasmine.createSpy().and.returnValue(of(task))
    };

    TestBed.configureTestingModule({
      imports: [ProjectTasksComponent],
      providers: [
        { provide: TasksApiService, useValue: tasksApi },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'project-1' } } }
        }
      ]
    });

    const fixture = TestBed.createComponent(ProjectTasksComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.taskForm.setValue({
      title: 'Implement task page',
      description: 'Add the task details',
      labels: 'frontend, urgent',
      status: 'TODO',
      priority: 'HIGH',
      dueDate: '2026-12-20T12:00'
    });

    component.createTask();
    fixture.detectChanges();

    expect(tasksApi.createTask).toHaveBeenCalledWith({
      projectId: 'project-1',
      title: 'Implement task page',
      description: 'Add the task details',
      labels: ['frontend', 'urgent'],
      status: 'TODO',
      priority: 'HIGH',
      dueDate: '2026-12-20T12:00'
    });
    expect(fixture.nativeElement.textContent).toContain('Implement task page');
  });

  it('shows field errors returned by the task service', () => {
    const tasksApi = {
      getTasks: jasmine.createSpy().and.returnValue(of([])),
      createTask: jasmine.createSpy().and.returnValue(throwError(() => ({
        message: 'Task validation failed.',
        errors: [
          {
            message: 'Task title must be 200 characters or fewer.',
            extensions: { code: 'BAD_USER_INPUT', field: 'title' }
          },
          {
            message: 'Task description must be 1,000 characters or fewer.',
            extensions: { code: 'BAD_USER_INPUT', field: 'description' }
          }
        ]
      })))
    };

    TestBed.configureTestingModule({
      imports: [ProjectTasksComponent],
      providers: [
        { provide: TasksApiService, useValue: tasksApi },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'project-1' } } }
        }
      ]
    });

    const fixture = TestBed.createComponent(ProjectTasksComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.taskForm.setValue({
      title: 'A task',
      description: 'A description',
      labels: '',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: ''
    });

    component.createTask();
    fixture.detectChanges();

    expect(component.taskForm.controls.title.getError('server'))
      .toBe('Task title must be 200 characters or fewer.');
    expect(component.taskForm.controls.description.getError('server'))
      .toBe('Task description must be 1,000 characters or fewer.');
    expect(fixture.nativeElement.textContent)
      .toContain('Task title must be 200 characters or fewer.');
    expect(fixture.nativeElement.textContent)
      .toContain('Task description must be 1,000 characters or fewer.');
  });
});
