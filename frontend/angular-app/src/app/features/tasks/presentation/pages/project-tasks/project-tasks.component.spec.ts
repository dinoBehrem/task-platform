import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { Task } from '../../../domain/models/task.model';
import { TasksApiService } from '../../../infrastructure/api/tasks-api.service';
import { ProjectTasksComponent } from './project-tasks.component';

const task: Task = {
  id: 'task-1',
  projectId: 'project-1',
  title: 'Implement task page',
  labels: ['frontend'],
  status: 'TODO',
  priority: 'HIGH',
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

    expect(tasksApi.getTasks).toHaveBeenCalledWith('project-1');
    expect(fixture.nativeElement.textContent).toContain('Implement task page');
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
      labels: 'frontend, urgent',
      status: 'TODO',
      priority: 'HIGH'
    });

    component.createTask();
    fixture.detectChanges();

    expect(tasksApi.createTask).toHaveBeenCalledWith({
      projectId: 'project-1',
      title: 'Implement task page',
      labels: ['frontend', 'urgent'],
      status: 'TODO',
      priority: 'HIGH'
    });
    expect(fixture.nativeElement.textContent).toContain('Implement task page');
  });
});
