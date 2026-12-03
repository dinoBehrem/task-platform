import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { CreateProjectHandler } from './application/commands/create-project/create-project.handler';
import { ProjectRepository } from './application/ports/project.repository';
import { GetTeamsHandler } from './application/queries/get-teams/get-teams.handler';
import { GetProjectsHandler } from './application/queries/get-projects/get-projects.handler';
import { ProjectsApiService } from './infrastructure/api/projects-api.service';
import { TeamsApiService } from './infrastructure/api/teams-api.service';
import { HttpProjectRepository } from './infrastructure/repositories/project.repository.http';

export function provideProjects(): EnvironmentProviders {
  return makeEnvironmentProviders([
    CreateProjectHandler,
    GetTeamsHandler,
    GetProjectsHandler,
    ProjectsApiService,
    TeamsApiService,
    { provide: ProjectRepository, useClass: HttpProjectRepository }
  ]);
}
