using ProjectService.Domain.Projects;

namespace ProjectService.Application.Common.Interfaces;

public interface IProjectRepository
{
    Task AddAsync(Project project, CancellationToken cancellationToken);

    Task<IReadOnlyList<Project>> GetAllAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<Project>> GetByTeamIdAsync(Guid teamId, CancellationToken cancellationToken);
}
