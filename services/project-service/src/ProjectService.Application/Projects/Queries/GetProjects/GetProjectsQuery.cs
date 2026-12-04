using ProjectService.Application.Common.Models;

namespace ProjectService.Application.Projects.Queries.GetProjects;

public sealed record GetProjectsQuery(PaginationQuery Pagination, ProjectSort Sort);
