import { Observable } from 'rxjs';
import { Project } from '../../domain/models/project.model';

export abstract class ProjectRepository {
  abstract getProjects(): Observable<Project[]>;
}
