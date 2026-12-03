import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG, ApiConfig } from '../../../../core/http/api-config';
import { TeamApiModel } from './team-api.models';

@Injectable()
export class TeamsApiService {
  constructor(
    private readonly http: HttpClient,
    @Inject(API_CONFIG) private readonly apiConfig: ApiConfig
  ) {}

  getTeams(): Observable<TeamApiModel[]> {
    return this.http.get<TeamApiModel[]>(`${this.apiConfig.baseUrl}/teams`);
  }
}
