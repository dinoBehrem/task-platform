import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Project } from '../../../domain/models/project.model';
import { ProjectRepository } from '../../ports/project.repository';
import { CreateProjectCommand } from './create-project.command';

@Injectable()
export class CreateProjectHandler {
  constructor(private readonly projectRepository: ProjectRepository) {}

  handle(command: CreateProjectCommand): Observable<Project> {
    return this.projectRepository.createProject(command);
  }
}
