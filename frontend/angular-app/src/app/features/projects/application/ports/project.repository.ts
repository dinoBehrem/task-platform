import { Observable } from 'rxjs';
import { PaginationParams } from '../../../../core/models/pagination-params';
import { PagedResult } from '../../../../core/models/paged-result';
import { Project } from '../../domain/models/project.model';
import { Team } from '../../domain/models/team.model';

export interface CreateProjectRequest {
  name: string;
  description: string;
  teamId: string;
}

export abstract class ProjectRepository {
  abstract getProjects(params: PaginationParams): Observable<PagedResult<Project>>;
  abstract getTeams(): Observable<Team[]>;
  abstract createProject(request: CreateProjectRequest): Observable<Project>;
}
