import { Observable } from 'rxjs';
import { Project } from '../../domain/models/project.model';
import { Team } from '../../domain/models/team.model';

export interface CreateProjectRequest {
  name: string;
  description: string;
  teamId: string;
}

export abstract class ProjectRepository {
  abstract getProjects(): Observable<Project[]>;
  abstract getTeams(): Observable<Team[]>;
  abstract createProject(request: CreateProjectRequest): Observable<Project>;
}
