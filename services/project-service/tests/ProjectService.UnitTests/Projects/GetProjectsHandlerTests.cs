using ProjectService.Application.Common.Interfaces;
using ProjectService.Application.Common.Models;
using ProjectService.Application.Projects.DTOs;
using ProjectService.Application.Projects.Queries.GetProjects;
using ProjectService.Domain.Projects;
using Xunit;

namespace ProjectService.UnitTests.Projects;

public sealed class GetProjectsHandlerTests
{
    [Fact]
    public async Task Handle_MapsRepositoryProjectsToDtos()
    {
        var id = Guid.NewGuid();
        var teamId = Guid.NewGuid();
        var repository = new FakeProjectRepository(
        [
            new Project
            {
                Id = id,
                Name = "Task Platform",
                Description = "A project description",
                TeamId = teamId
            }
        ]);
        var handler = new GetProjectsHandler(repository);

        var result = await handler.Handle(
            new GetProjectsQuery(new PaginationQuery(), ProjectSort.Default),
            CancellationToken.None);

        Assert.Equal([new ProjectDto(id, "Task Platform", "A project description", teamId)], result.Items);
        Assert.Equal(1, result.Page);
        Assert.Equal(10, result.PageSize);
        Assert.Equal(1, result.TotalCount);
        Assert.Equal(1, result.TotalPages);
        Assert.False(result.HasPreviousPage);
        Assert.False(result.HasNextPage);
    }

    [Fact]
    public void PaginatedList_IndicatesPreviousAndNextPages()
    {
        var result = new PaginatedList<ProjectDto>(
            [],
            Page: 2,
            PageSize: 10,
            TotalCount: 25);

        Assert.Equal(3, result.TotalPages);
        Assert.True(result.HasPreviousPage);
        Assert.True(result.HasNextPage);
    }

    [Fact]
    public void PaginationQuery_ClampsInvalidPageAndOversizedPageSize()
    {
        var pagination = new PaginationQuery(page: 0, pageSize: 500);

        Assert.Equal(1, pagination.Page);
        Assert.Equal(PaginationQuery.MaxPageSize, pagination.PageSize);
        Assert.Equal(0, pagination.Skip);
    }

    [Fact]
    public async Task Handle_ForwardsPaginationAndSortToRepository()
    {
        var repository = new CapturingProjectRepository();
        var handler = new GetProjectsHandler(repository);
        var pagination = new PaginationQuery(page: 3, pageSize: 25);
        var sort = new ProjectSort(ProjectSortColumn.Name, ProjectSortDirection.Desc);

        await handler.Handle(
            new GetProjectsQuery(pagination, sort),
            CancellationToken.None);

        Assert.Same(pagination, repository.Pagination);
        Assert.Same(sort, repository.Sort);
    }

    private sealed class CapturingProjectRepository : IProjectRepository
    {
        public PaginationQuery? Pagination { get; private set; }

        public ProjectSort? Sort { get; private set; }

        public Task AddAsync(Project project, CancellationToken cancellationToken)
        {
            return Task.CompletedTask;
        }

        public Task<IReadOnlyList<Project>> GetAllAsync(CancellationToken cancellationToken)
        {
            return Task.FromResult<IReadOnlyList<Project>>([]);
        }

        public Task<PaginatedList<Project>> GetProjectsAsync(
            PaginationQuery pagination,
            ProjectSort sort,
            CancellationToken cancellationToken)
        {
            Pagination = pagination;
            Sort = sort;
            return Task.FromResult(new PaginatedList<Project>(
                [],
                pagination.Page,
                pagination.PageSize,
                0));
        }

        public Task<IReadOnlyList<Project>> GetByTeamIdAsync(
            Guid teamId,
            CancellationToken cancellationToken)
        {
            return Task.FromResult<IReadOnlyList<Project>>([]);
        }
    }

    private sealed class FakeProjectRepository(IReadOnlyList<Project> projects) : IProjectRepository
    {
        public Task AddAsync(Project project, CancellationToken cancellationToken)
        {
            return Task.CompletedTask;
        }

        public Task<IReadOnlyList<Project>> GetAllAsync(CancellationToken cancellationToken)
        {
            return Task.FromResult(projects);
        }

        public Task<PaginatedList<Project>> GetProjectsAsync(
            PaginationQuery pagination,
            ProjectSort sort,
            CancellationToken cancellationToken)
        {
            return Task.FromResult(new PaginatedList<Project>(
                projects.Skip(pagination.Skip).Take(pagination.PageSize).ToArray(),
                pagination.Page,
                pagination.PageSize,
                projects.Count));
        }

        public Task<IReadOnlyList<Project>> GetByTeamIdAsync(
            Guid teamId,
            CancellationToken cancellationToken)
        {
            return Task.FromResult<IReadOnlyList<Project>>(
                projects.Where(project => project.TeamId == teamId).ToArray());
        }
    }
}
