import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { ProjectRepository } from './application/ports/project.repository';
import { GetProjectsHandler } from './application/queries/get-projects/get-projects.handler';
import { ProjectsApiService } from './infrastructure/api/projects-api.service';
import { HttpProjectRepository } from './infrastructure/repositories/project.repository.http';

export function provideProjects(): EnvironmentProviders {
  return makeEnvironmentProviders([
    GetProjectsHandler,
    ProjectsApiService,
    { provide: ProjectRepository, useClass: HttpProjectRepository }
  ]);
}
