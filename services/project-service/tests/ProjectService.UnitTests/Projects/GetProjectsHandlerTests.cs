using ProjectService.Application.Common.Interfaces;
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

        var result = await handler.Handle(new GetProjectsQuery(), CancellationToken.None);

        Assert.Equal([new ProjectDto(id, "Task Platform", "A project description", teamId)], result);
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

        public Task<IReadOnlyList<Project>> GetByTeamIdAsync(
            Guid teamId,
            CancellationToken cancellationToken)
        {
            return Task.FromResult<IReadOnlyList<Project>>(
                projects.Where(project => project.TeamId == teamId).ToArray());
        }
    }
}
