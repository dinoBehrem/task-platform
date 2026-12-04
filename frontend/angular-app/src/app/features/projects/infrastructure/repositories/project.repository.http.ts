import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { PagedResult } from '../../../../core/models/paged-result';
import { PaginationParams } from '../../../../core/models/pagination-params';
import { Project } from '../../domain/models/project.model';
import { Team } from '../../domain/models/team.model';
import { CreateProjectRequest, ProjectRepository } from '../../application/ports/project.repository';
import { ProjectsApiService } from '../api/projects-api.service';
import { TeamsApiService } from '../api/teams-api.service';

@Injectable()
export class HttpProjectRepository extends ProjectRepository {
  constructor(
    private readonly projectsApi: ProjectsApiService,
    private readonly teamsApi: TeamsApiService
  ) {
    super();
  }

  getProjects(params: PaginationParams): Observable<PagedResult<Project>> {
    return this.projectsApi.getProjects(params).pipe(
      map(result => ({
        ...result,
        items: result.items.map(project => ({
          id: project.id,
          name: project.name,
          description: project.description,
          teamId: project.teamId
        }))
      }))
    );
  }

  getTeams(): Observable<Team[]> {
    return this.teamsApi.getTeams().pipe(
      map(teams =>
        teams.map(team => ({
          id: team.id,
          name: team.name
        }))
      )
    );
  }

  createProject(request: CreateProjectRequest): Observable<Project> {
    return this.projectsApi.createProject(request).pipe(
      map(project => ({
        id: project.id,
        name: project.name,
        description: project.description,
        teamId: project.teamId
      }))
    );
  }
}
