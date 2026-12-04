using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using ProjectService.Application.Common.Interfaces;
using ProjectService.Application.Common.Models;
using ProjectService.Application.Projects.Queries.GetProjects;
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
        ProjectSort sort,
        CancellationToken cancellationToken)
    {
        var query = dbContext.Projects
            .AsNoTracking()
            .AsQueryable();

        var orderedQuery = sort.Column switch
        {
            ProjectSortColumn.Id => ApplySort(query, project => project.Id, sort.Direction),
            ProjectSortColumn.Name => ApplySort(query, project => project.Name, sort.Direction),
            ProjectSortColumn.Description => ApplySort(query, project => project.Description, sort.Direction),
            ProjectSortColumn.TeamName => ApplySort(query, project => project.Team!.Name, sort.Direction),
            _ => throw new ArgumentOutOfRangeException(nameof(sort), sort.Column, "Unsupported project sort column.")
        };

        if (sort.Column != ProjectSortColumn.Id)
        {
            orderedQuery = orderedQuery.ThenBy(project => project.Id);
        }

        return await orderedQuery.ToPaginatedListAsync(pagination, cancellationToken);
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

    private static IOrderedQueryable<Project> ApplySort<TKey>(
        IQueryable<Project> query,
        Expression<Func<Project, TKey>> keySelector,
        ProjectSortDirection direction)
    {
        return direction switch
        {
            ProjectSortDirection.Asc => query.OrderBy(keySelector),
            ProjectSortDirection.Desc => query.OrderByDescending(keySelector),
            _ => throw new ArgumentOutOfRangeException(nameof(direction), direction, "Unsupported sort direction.")
        };
    }
}
