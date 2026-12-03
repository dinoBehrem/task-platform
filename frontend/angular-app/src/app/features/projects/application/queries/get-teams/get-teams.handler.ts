import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Team } from '../../../domain/models/team.model';
import { ProjectRepository } from '../../ports/project.repository';
import { GetTeamsQuery } from './get-teams.query';

@Injectable()
export class GetTeamsHandler {
  constructor(private readonly projectRepository: ProjectRepository) {}

  handle(_query: GetTeamsQuery): Observable<Team[]> {
    return this.projectRepository.getTeams();
  }
}
