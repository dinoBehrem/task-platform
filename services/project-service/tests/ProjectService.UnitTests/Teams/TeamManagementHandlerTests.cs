using ProjectService.Application.Common.Interfaces;
using ProjectService.Application.Common.Models;
using ProjectService.Application.Projects.DTOs;
using ProjectService.Application.Projects.Queries.GetProjects;
using ProjectService.Application.Teams;
using ProjectService.Application.Teams.DTOs;
using ProjectService.Domain.Projects;
using ProjectService.Domain.Teams;
using Xunit;

namespace ProjectService.UnitTests.Teams;

public sealed class TeamManagementHandlerTests
{
    [Fact]
    public async Task GetTeamsAndGetTeam_MapRepositoriesToDtos()
    {
        var teamId = Guid.NewGuid();
        var teamRepository = new FakeTeamRepository(
            [new Team { Id = teamId, Name = "Platform" }]);
        var handler = new TeamManagementHandler(
            teamRepository,
            new FakeProjectRepository([]));

        var teams = await handler.GetTeamsAsync(CancellationToken.None);
        var team = await handler.GetTeamAsync(teamId, CancellationToken.None);
        var unknownTeam = await handler.GetTeamAsync(Guid.NewGuid(), CancellationToken.None);

        Assert.Equal([new TeamDto(teamId, "Platform")], teams);
        Assert.Equal(new TeamDto(teamId, "Platform"), team);
        Assert.Null(unknownTeam);
    }

    [Fact]
    public async Task CreateTeam_PersistsAndReturnsCreatedTeam()
    {
        var teamRepository = new FakeTeamRepository([]);
        var handler = new TeamManagementHandler(
            teamRepository,
            new FakeProjectRepository([]));

        var result = await handler.CreateTeamAsync("Platform", CancellationToken.None);

        Assert.Equal("Platform", result.Name);
        Assert.NotEqual(Guid.Empty, result.Id);
        Assert.Contains(teamRepository.Teams, team =>
            team.Id == result.Id && team.Name == "Platform");
    }

    [Fact]
    public async Task CreateProject_ReturnsNullForUnknownTeamAndCreatesProjectForKnownTeam()
    {
        var teamId = Guid.NewGuid();
        var teamRepository = new FakeTeamRepository(
            [new Team { Id = teamId, Name = "Platform" }]);
        var projectRepository = new FakeProjectRepository([]);
        var handler = new TeamManagementHandler(teamRepository, projectRepository);

        var unknownProject = await handler.CreateProjectAsync(
            Guid.NewGuid(),
            "Unknown",
            "Should not be created",
            CancellationToken.None);
        var createdProject = await handler.CreateProjectAsync(
            teamId,
            "Task Platform",
            "Project description",
            CancellationToken.None);

        Assert.Null(unknownProject);
        Assert.NotNull(createdProject);
        Assert.Equal("Task Platform", createdProject.Name);
        Assert.Equal("Project description", createdProject.Description);
        Assert.Equal(teamId, createdProject.TeamId);
        Assert.Contains(projectRepository.Projects, project =>
            project.Id == createdProject.Id &&
            project.TeamId == teamId &&
            project.Name == "Task Platform");
    }

    [Fact]
    public async Task GetTeamProjects_ReturnsNullForUnknownTeam()
    {
        var handler = CreateHandler([], []);

        var result = await handler.GetTeamProjectsAsync(
            Guid.NewGuid(),
            CancellationToken.None);

        Assert.Null(result);
    }

    [Fact]
    public async Task AddMember_ReturnsNotFoundForUnknownTeam()
    {
        var handler = CreateHandler([], []);

        var result = await handler.AddMemberAsync(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "Member",
            CancellationToken.None);

        Assert.Equal(AddTeamMemberStatus.TeamNotFound, result.Status);
        Assert.Null(result.Member);
    }

    [Fact]
    public async Task AddMember_RejectsDuplicateAndCanRemoveMembership()
    {
        var teamId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var repository = new FakeTeamRepository([new Team { Id = teamId, Name = "Platform" }]);
        var handler = new TeamManagementHandler(repository, new FakeProjectRepository([]));

        var added = await handler.AddMemberAsync(
            teamId,
            userId,
            "Member",
            CancellationToken.None);
        var duplicate = await handler.AddMemberAsync(
            teamId,
            userId,
            "Member",
            CancellationToken.None);

        Assert.Equal(AddTeamMemberStatus.Added, added.Status);
        Assert.Equal(userId, added.Member?.UserId);
        Assert.Equal(AddTeamMemberStatus.AlreadyMember, duplicate.Status);
        Assert.True(await handler.RemoveMemberAsync(teamId, userId, CancellationToken.None));
        Assert.False(await handler.RemoveMemberAsync(teamId, userId, CancellationToken.None));
    }

    [Fact]
    public async Task GetTeamProjects_ReturnsOnlyProjectsForTheRequestedTeam()
    {
        var teamId = Guid.NewGuid();
        var otherTeamId = Guid.NewGuid();
        var projects = new FakeProjectRepository(
        [
            new Project { Id = Guid.NewGuid(), Name = "Current", TeamId = teamId },
            new Project { Id = Guid.NewGuid(), Name = "Other", TeamId = otherTeamId }
        ]);
        var handler = new TeamManagementHandler(
            new FakeTeamRepository([new Team { Id = teamId, Name = "Platform" }]),
            projects);

        var result = await handler.GetTeamProjectsAsync(teamId, CancellationToken.None);

        Assert.Equal([new ProjectDto(projects.Projects[0].Id, "Current", string.Empty, teamId)], result);
    }

    private static TeamManagementHandler CreateHandler(
        IReadOnlyList<Team> teams,
        IReadOnlyList<Membership> memberships)
    {
        return new TeamManagementHandler(
            new FakeTeamRepository(teams, memberships),
            new FakeProjectRepository([]));
    }

    private sealed class FakeTeamRepository(
        IReadOnlyList<Team> teams,
        IReadOnlyList<Membership>? initialMemberships = null) : ITeamRepository
    {
        private readonly List<Team> storedTeams = teams.ToList();
        private readonly List<Membership> memberships = initialMemberships?.ToList() ?? [];

        public IReadOnlyList<Team> Teams => storedTeams;

        public Task<IReadOnlyList<Team>> GetAllAsync(CancellationToken cancellationToken)
        {
            return Task.FromResult<IReadOnlyList<Team>>(storedTeams);
        }

        public Task<Team?> GetByIdAsync(Guid teamId, CancellationToken cancellationToken)
        {
            return Task.FromResult(storedTeams.FirstOrDefault(team => team.Id == teamId));
        }

        public Task AddAsync(Team team, CancellationToken cancellationToken)
        {
            storedTeams.Add(team);
            return Task.CompletedTask;
        }

        public Task<Membership?> GetMembershipAsync(
            Guid teamId,
            Guid userId,
            CancellationToken cancellationToken)
        {
            return Task.FromResult(
                memberships.FirstOrDefault(item => item.TeamId == teamId && item.UserId == userId));
        }

        public Task AddMembershipAsync(Membership membership, CancellationToken cancellationToken)
        {
            memberships.Add(membership);
            return Task.CompletedTask;
        }

        public Task<bool> RemoveMembershipAsync(
            Guid teamId,
            Guid userId,
            CancellationToken cancellationToken)
        {
            var membership = memberships.FirstOrDefault(
                item => item.TeamId == teamId && item.UserId == userId);
            if (membership is null)
            {
                return Task.FromResult(false);
            }

            memberships.Remove(membership);
            return Task.FromResult(true);
        }
    }

    private sealed class FakeProjectRepository(IReadOnlyList<Project> projects) : IProjectRepository
    {
        private readonly List<Project> storedProjects = projects.ToList();

        public IReadOnlyList<Project> Projects => storedProjects;

        public Task AddAsync(Project project, CancellationToken cancellationToken)
        {
            storedProjects.Add(project);
            return Task.CompletedTask;
        }

        public Task<IReadOnlyList<Project>> GetAllAsync(CancellationToken cancellationToken)
        {
            return Task.FromResult<IReadOnlyList<Project>>(storedProjects);
        }

        public Task<PaginatedList<Project>> GetProjectsAsync(
            PaginationQuery pagination,
            ProjectSort sort,
            CancellationToken cancellationToken)
        {
            return Task.FromResult(new PaginatedList<Project>(
                storedProjects.Skip(pagination.Skip).Take(pagination.PageSize).ToArray(),
                pagination.Page,
                pagination.PageSize,
                storedProjects.Count));
        }

        public Task<IReadOnlyList<Project>> GetByTeamIdAsync(
            Guid teamId,
            CancellationToken cancellationToken)
        {
            return Task.FromResult<IReadOnlyList<Project>>(
                storedProjects.Where(project => project.TeamId == teamId).ToArray());
        }
    }
}
