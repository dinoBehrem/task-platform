import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Project } from '../../domain/models/project.model';
import { ProjectRepository } from '../../application/ports/project.repository';
import { ProjectsApiService } from '../api/projects-api.service';

@Injectable()
export class HttpProjectRepository extends ProjectRepository {
  constructor(private readonly projectsApi: ProjectsApiService) {
    super();
  }

  getProjects(): Observable<Project[]> {
    return this.projectsApi.getProjects().pipe(
      map(projects =>
        projects.map(project => ({
          id: project.id,
          name: project.name,
          description: project.description
        }))
      )
    );
  }
}
