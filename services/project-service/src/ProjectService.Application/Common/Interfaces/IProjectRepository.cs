using ProjectService.Application.Common.Models;
using ProjectService.Application.Projects.Queries.GetProjects;
using ProjectService.Domain.Projects;

namespace ProjectService.Application.Common.Interfaces;

public interface IProjectRepository
{
    Task AddAsync(Project project, CancellationToken cancellationToken);

    Task<IReadOnlyList<Project>> GetAllAsync(CancellationToken cancellationToken);

    Task<PaginatedList<Project>> GetProjectsAsync(
        PaginationQuery pagination,
        ProjectSort sort,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<Project>> GetByTeamIdAsync(Guid teamId, CancellationToken cancellationToken);
}
