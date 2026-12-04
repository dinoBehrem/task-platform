import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_CONFIG } from '../../../../core/http/api-config';
import { ProjectsApiService } from './projects-api.service';

describe('ProjectsApiService', () => {
  let service: ProjectsApiService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectsApiService,
        { provide: API_CONFIG, useValue: { baseUrl: '/api' } },
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ProjectsApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('sends sort directions using the API enum names', () => {
    service.getProjects({
      page: 2,
      pageSize: 5,
      sortBy: 'name',
      sortDirection: 'desc'
    }).subscribe();

    const request = httpTestingController.expectOne(
      req => req.url === '/api/projects'
    );
    expect(request.request.params.get('page')).toBe('2');
    expect(request.request.params.get('pageSize')).toBe('5');
    expect(request.request.params.get('sortBy')).toBe('name');
    expect(request.request.params.get('sortDirection')).toBe('Desc');
    request.flush({
      items: [],
      page: 2,
      pageSize: 5,
      totalCount: 0,
      totalPages: 0,
      hasPreviousPage: true,
      hasNextPage: false
    });
  });
});
