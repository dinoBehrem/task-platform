import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG, ApiConfig } from '../../../../core/http/api-config';
import { CreateProjectApiModel, ProjectApiModel } from './project-api.models';

@Injectable()
export class ProjectsApiService {
  constructor(
    private readonly http: HttpClient,
    @Inject(API_CONFIG) private readonly apiConfig: ApiConfig
  ) {}

  getProjects(): Observable<ProjectApiModel[]> {
    return this.http.get<ProjectApiModel[]>(`${this.apiConfig.baseUrl}/projects`);
  }

  createProject(request: CreateProjectApiModel): Observable<ProjectApiModel> {
    return this.http.post<ProjectApiModel>(`${this.apiConfig.baseUrl}/projects`, request);
  }
}
