using Microsoft.EntityFrameworkCore;
using ProjectService.Application.Common.Interfaces;
using ProjectService.Application.Common.Models;
using ProjectService.Domain.Projects;
using ProjectService.Infrastructure.Persistence.Extensions;

namespace ProjectService.Infrastructure.Persistence.Repositories;

public sealed class ProjectRepository(ProjectDbContext dbContext) : IProjectRepository
{
    public async Task AddAsync(Project project, CancellationToken cancellationToken)
    {
        dbContext.Projects.Add(project);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Project>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await dbContext.Projects
            .AsNoTracking()
            .ToListAsync(cancellationToken);
    }

    public async Task<PaginatedList<Project>> GetProjectsAsync(
        PaginationQuery pagination,
        CancellationToken cancellationToken)
    {
        return await dbContext.Projects
            .AsNoTracking()
            .OrderBy(project => project.Id)
            .ToPaginatedListAsync(pagination, cancellationToken);
    }

    public async Task<IReadOnlyList<Project>> GetByTeamIdAsync(
        Guid teamId,
        CancellationToken cancellationToken)
    {
        return await dbContext.Projects
            .AsNoTracking()
            .Where(project => project.TeamId == teamId)
            .ToListAsync(cancellationToken);
    }
}
