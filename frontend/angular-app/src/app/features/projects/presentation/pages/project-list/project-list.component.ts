import { Component, OnInit, signal } from '@angular/core';
import { ApiErrorHandler } from '../../../../../core/http/api-error-handler';
import { Project } from '../../../domain/models/project.model';
import { GetProjectsHandler } from '../../../application/queries/get-projects/get-projects.handler';
import { GetProjectsQuery } from '../../../application/queries/get-projects/get-projects.query';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [],
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.css'
})
export class ProjectListComponent implements OnInit {
  readonly projects = signal<Project[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  constructor(
    private readonly getProjectsHandler: GetProjectsHandler,
    private readonly apiErrorHandler: ApiErrorHandler
  ) {}

  ngOnInit(): void {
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
}
