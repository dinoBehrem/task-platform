import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ApiErrorHandler } from '../../../../../core/http/api-error-handler';
import { CreateProjectHandler } from '../../../application/commands/create-project/create-project.handler';
import { GetTeamsHandler } from '../../../application/queries/get-teams/get-teams.handler';
import { GetProjectsHandler } from '../../../application/queries/get-projects/get-projects.handler';
import { ProjectListComponent } from './project-list.component';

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
        { provide: GetProjectsHandler, useValue: { handle: () => of([]) } },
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
});
