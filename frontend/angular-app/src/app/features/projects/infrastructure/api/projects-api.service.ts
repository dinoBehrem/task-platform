import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PagedResult } from '../../../../core/models/paged-result';
import { PaginationParams } from '../../../../core/models/pagination-params';
import { API_CONFIG, ApiConfig } from '../../../../core/http/api-config';
import { CreateProjectApiModel, ProjectApiModel } from './project-api.models';

@Injectable()
export class ProjectsApiService {
  constructor(
    private readonly http: HttpClient,
    @Inject(API_CONFIG) private readonly apiConfig: ApiConfig
  ) {}

  getProjects(params: PaginationParams): Observable<PagedResult<ProjectApiModel>> {
    const httpParams = new HttpParams()
      .set('page', params.page ?? 1)
      .set('pageSize', params.pageSize ?? 10)
      .set('sortBy', params.sortBy ?? 'id')
      .set('sortDirection', params.sortDirection === 'desc' ? 'Desc' : 'Asc');

    return this.http.get<PagedResult<ProjectApiModel>>(
      `${this.apiConfig.baseUrl}/projects`,
      { params: httpParams }
    );
  }

  createProject(request: CreateProjectApiModel): Observable<ProjectApiModel> {
    return this.http.post<ProjectApiModel>(`${this.apiConfig.baseUrl}/projects`, request);
  }
}
