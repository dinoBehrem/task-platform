import { PaginationParams } from '../../../../../core/models/pagination-params';

export class GetProjectsQuery {
  constructor(readonly pagination: PaginationParams = {}) {}
}
