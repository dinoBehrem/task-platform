import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PagedResult } from '../../../../../core/models/paged-result';
import { Project } from '../../../domain/models/project.model';
import { ProjectRepository } from '../../ports/project.repository';
import { GetProjectsQuery } from './get-projects.query';

@Injectable()
export class GetProjectsHandler {
  constructor(private readonly projectRepository: ProjectRepository) {}

  handle(query: GetProjectsQuery): Observable<PagedResult<Project>> {
    return this.projectRepository.getProjects(query.pagination);
  }
}
