import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ApiErrorHandler } from '../../../../../core/http/api-error-handler';
import { PagedResult } from '../../../../../core/models/paged-result';
import { Project } from '../../../domain/models/project.model';
import { CreateProjectHandler } from '../../../application/commands/create-project/create-project.handler';
import { GetTeamsHandler } from '../../../application/queries/get-teams/get-teams.handler';
import { GetProjectsHandler } from '../../../application/queries/get-projects/get-projects.handler';
import { GetProjectsQuery } from '../../../application/queries/get-projects/get-projects.query';
import { ProjectListComponent } from './project-list.component';

function pagedProjects(
  items: Project[] = [],
  page = 1,
  pageSize = 10,
  totalCount = items.length
): PagedResult<Project> {
  return {
    items,
    page,
    pageSize,
    totalCount,
    totalPages: Math.ceil(totalCount / pageSize),
    hasPreviousPage: page > 1,
    hasNextPage: page < Math.ceil(totalCount / pageSize)
  };
}

describe('ProjectListComponent', () => {
  it('shows field validation messages returned by the API', () => {
    const createProjectHandler = {
      handle: jasmine.createSpy().and.returnValue(
        throwError(
          () =>
            new HttpErrorResponse({
              status: 400,
              error: {
                errors: {
                  Name: ['Name is required.'],
                  TeamId: ['TeamId must be a non-empty GUID.']
                }
              }
            })
        )
      )
    };

    TestBed.configureTestingModule({
      imports: [ProjectListComponent],
      providers: [
        { provide: CreateProjectHandler, useValue: createProjectHandler },
        { provide: GetTeamsHandler, useValue: { handle: () => of([{ id: 'team-id', name: 'Platform' }]) } },
        { provide: GetProjectsHandler, useValue: { handle: () => of(pagedProjects()) } },
        ApiErrorHandler
      ]
    });

    const fixture = TestBed.createComponent(ProjectListComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.projectForm.setValue({
      name: 'Example',
      description: '',
      teamId: 'team-id'
    });
    component.createProject();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('select').textContent).toContain('Platform');
    const renderedText = fixture.nativeElement.textContent as string;
    expect(renderedText).toContain('Name is required.');
    expect(renderedText).toContain('TeamId must be a non-empty GUID.');
  });

  it('renders projects in a table and requests the selected page', () => {
    const getProjectsHandler = {
      handle: jasmine.createSpy().and.returnValues(
        of(pagedProjects([{ id: 'project-1', name: 'First', description: 'First project', teamId: 'team-1' }], 1, 10, 11)),
        of(pagedProjects([{ id: 'project-11', name: 'Eleventh', description: 'Last project', teamId: 'team-1' }], 2, 10, 11))
      )
    };

    TestBed.configureTestingModule({
      imports: [ProjectListComponent],
      providers: [
        { provide: CreateProjectHandler, useValue: { handle: () => of({}) } },
        { provide: GetTeamsHandler, useValue: { handle: () => of([{ id: 'team-1', name: 'Platform' }]) } },
        { provide: GetProjectsHandler, useValue: getProjectsHandler },
        ApiErrorHandler
      ]
    });

    const fixture = TestBed.createComponent(ProjectListComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('table')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('First');
    expect(fixture.nativeElement.textContent).toContain('Platform');
    expect(fixture.nativeElement.textContent).not.toContain('Project ID');

    fixture.componentInstance.changePage(2);
    fixture.detectChanges();

    expect(getProjectsHandler.handle).toHaveBeenCalledWith(
      new GetProjectsQuery({ page: 2, pageSize: 10, sortBy: 'id', sortDirection: 'asc' })
    );
    expect(fixture.nativeElement.textContent).toContain('Eleventh');
  });

  it('resets to the first page when the sort changes', () => {
    const getProjectsHandler = {
      handle: jasmine.createSpy().and.returnValue(of(pagedProjects()))
    };

    TestBed.configureTestingModule({
      imports: [ProjectListComponent],
      providers: [
        { provide: CreateProjectHandler, useValue: { handle: () => of({}) } },
        { provide: GetTeamsHandler, useValue: { handle: () => of([]) } },
        { provide: GetProjectsHandler, useValue: getProjectsHandler },
        ApiErrorHandler
      ]
    });

    const fixture = TestBed.createComponent(ProjectListComponent);
    fixture.detectChanges();
    fixture.componentInstance.changePage(3);
    fixture.componentInstance.changeSort({ key: 'name', direction: 'desc' });

    expect(getProjectsHandler.handle).toHaveBeenCalledWith(
      new GetProjectsQuery({ page: 1, pageSize: 10, sortBy: 'name', sortDirection: 'desc' })
    );
  });
});
