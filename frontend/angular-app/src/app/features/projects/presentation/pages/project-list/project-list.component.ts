import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiErrorHandler } from '../../../../../core/http/api-error-handler';
import { Project } from '../../../domain/models/project.model';
import { Team } from '../../../domain/models/team.model';
import { GetProjectsHandler } from '../../../application/queries/get-projects/get-projects.handler';
import { GetProjectsQuery } from '../../../application/queries/get-projects/get-projects.query';
import { CreateProjectHandler } from '../../../application/commands/create-project/create-project.handler';
import { GetTeamsHandler } from '../../../application/queries/get-teams/get-teams.handler';
import { GetTeamsQuery } from '../../../application/queries/get-teams/get-teams.query';

type ProjectFormField = 'name' | 'description' | 'teamId';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.css'
})
export class ProjectListComponent implements OnInit {
  readonly projects = signal<Project[]>([]);
  readonly teams = signal<Team[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly teamsLoading = signal(true);
  readonly teamsError = signal<string | null>(null);
  readonly submitting = signal(false);
  readonly formError = signal<string | null>(null);
  readonly fieldErrors = signal<Partial<Record<ProjectFormField, string[]>>>({});
  private readonly formBuilder = inject(FormBuilder);
  readonly projectForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(1000)]],
    teamId: ['', Validators.required]
  });

  constructor(
    private readonly getProjectsHandler: GetProjectsHandler,
    private readonly getTeamsHandler: GetTeamsHandler,
    private readonly createProjectHandler: CreateProjectHandler,
    private readonly apiErrorHandler: ApiErrorHandler
  ) {}

  ngOnInit(): void {
    this.getTeamsHandler.handle(new GetTeamsQuery()).subscribe({
      next: teams => {
        this.teams.set(teams);
        this.teamsLoading.set(false);
      },
      error: error => {
        this.teamsError.set(
          this.apiErrorHandler.getMessage(error, 'Could not load teams.')
        );
        this.teamsLoading.set(false);
      }
    });

    this.getProjectsHandler.handle(new GetProjectsQuery()).subscribe({
      next: projects => {
        this.projects.set(projects);
        this.loading.set(false);
      },
      error: error => {
        this.error.set(
          this.apiErrorHandler.getMessage(error, 'Could not load projects.')
        );
        this.loading.set(false);
      }
    });
  }

  createProject(): void {
    this.formError.set(null);
    this.fieldErrors.set({});
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.createProjectHandler.handle(this.projectForm.getRawValue()).subscribe({
      next: project => {
        this.projects.update(projects => [...projects, project]);
        this.projectForm.reset();
        this.submitting.set(false);
      },
      error: error => {
        const validationErrors = this.apiErrorHandler.getValidationErrors(error);
        if (validationErrors) {
          this.setFieldErrors(validationErrors);
        } else {
          this.formError.set(
            this.apiErrorHandler.getMessage(error, 'Could not create project.')
          );
        }
        this.submitting.set(false);
      }
    });
  }

  clearFieldErrors(field: ProjectFormField): void {
    this.fieldErrors.update(errors => {
      if (!errors[field]) {
        return errors;
      }

      const updatedErrors = { ...errors };
      delete updatedErrors[field];
      return updatedErrors;
    });
  }

  private setFieldErrors(errors: Record<string, string[]>): void {
    const fieldErrors: Partial<Record<ProjectFormField, string[]>> = {};
    for (const [field, messages] of Object.entries(errors)) {
      const formField = this.toFormField(field);
      if (formField) {
        fieldErrors[formField] = [...(fieldErrors[formField] ?? []), ...messages];
      }
    }

    this.fieldErrors.set(fieldErrors);
    if (Object.keys(fieldErrors).length === 0) {
      this.formError.set('The server returned validation errors for this project.');
    }
  }

  private toFormField(field: string): ProjectFormField | null {
    switch (field.toLowerCase()) {
      case 'name':
        return 'name';
      case 'description':
        return 'description';
      case 'teamid':
        return 'teamId';
      default:
        return null;
    }
  }
}
