import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Project } from '../../../domain/models/project.model';
import { ProjectRepository } from '../../ports/project.repository';
import { GetProjectsQuery } from './get-projects.query';

@Injectable()
export class GetProjectsHandler {
  constructor(private readonly projectRepository: ProjectRepository) {}

  handle(_query: GetProjectsQuery): Observable<Project[]> {
    return this.projectRepository.getProjects();
  }
}
