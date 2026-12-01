import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { API_CONFIG, ApiConfig } from './http/api-config';
import { ApiErrorHandler } from './http/api-error-handler';

const apiConfig: ApiConfig = {
  baseUrl: '/api'
};

export function provideCore(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideHttpClient(),
    { provide: API_CONFIG, useValue: apiConfig },
    ApiErrorHandler
  ]);
}
