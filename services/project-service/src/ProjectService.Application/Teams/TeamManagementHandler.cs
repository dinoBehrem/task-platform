using ProjectService.Application.Common.Interfaces;
using ProjectService.Application.Projects.DTOs;
using ProjectService.Application.Teams.DTOs;
using ProjectService.Domain.Projects;
using ProjectService.Domain.Teams;

namespace ProjectService.Application.Teams;

public sealed class TeamManagementHandler(
    ITeamRepository teamRepository,
    IProjectRepository projectRepository)
{
    public async Task<IReadOnlyList<TeamDto>> GetTeamsAsync(CancellationToken cancellationToken)
    {
        var teams = await teamRepository.GetAllAsync(cancellationToken);
        return teams.Select(team => new TeamDto(team.Id, team.Name)).ToArray();
    }

    public async Task<TeamDto?> GetTeamAsync(Guid teamId, CancellationToken cancellationToken)
    {
        var team = await teamRepository.GetByIdAsync(teamId, cancellationToken);
        return team is null ? null : new TeamDto(team.Id, team.Name);
    }

    public async Task<TeamDto> CreateTeamAsync(string name, CancellationToken cancellationToken)
    {
        var team = new Team
        {
            Id = Guid.NewGuid(),
            Name = name
        };
        await teamRepository.AddAsync(team, cancellationToken);
        return new TeamDto(team.Id, team.Name);
    }

    public async Task<ProjectDto?> CreateProjectAsync(
        Guid teamId,
        string name,
        string description,
        CancellationToken cancellationToken)
    {
        var team = await teamRepository.GetByIdAsync(teamId, cancellationToken);
        if (team is null)
        {
            return null;
        }

        var project = new Project
        {
            Id = Guid.NewGuid(),
            Name = name,
            Description = description,
            TeamId = teamId
        };
        await projectRepository.AddAsync(project, cancellationToken);
        return new ProjectDto(project.Id, project.Name, project.Description, project.TeamId);
    }

    public async Task<AddTeamMemberResult> AddMemberAsync(
        Guid teamId,
        Guid userId,
        string role,
        CancellationToken cancellationToken)
    {
        var team = await teamRepository.GetByIdAsync(teamId, cancellationToken);
        if (team is null)
        {
            return new AddTeamMemberResult(AddTeamMemberStatus.TeamNotFound);
        }

        var existingMembership = await teamRepository.GetMembershipAsync(
            teamId,
            userId,
            cancellationToken);
        if (existingMembership is not null)
        {
            return new AddTeamMemberResult(AddTeamMemberStatus.AlreadyMember);
        }

        var membership = new Membership
        {
            Id = Guid.NewGuid(),
            TeamId = teamId,
            UserId = userId,
            Role = role
        };
        await teamRepository.AddMembershipAsync(membership, cancellationToken);

        return new AddTeamMemberResult(
            AddTeamMemberStatus.Added,
            new TeamMemberDto(membership.Id, membership.TeamId, membership.UserId, membership.Role));
    }

    public Task<bool> RemoveMemberAsync(
        Guid teamId,
        Guid userId,
        CancellationToken cancellationToken)
    {
        return teamRepository.RemoveMembershipAsync(teamId, userId, cancellationToken);
    }

    public async Task<IReadOnlyList<ProjectDto>?> GetTeamProjectsAsync(
        Guid teamId,
        CancellationToken cancellationToken)
    {
        var team = await teamRepository.GetByIdAsync(teamId, cancellationToken);
        if (team is null)
        {
            return null;
        }

        var projects = await projectRepository.GetByTeamIdAsync(teamId, cancellationToken);
        return projects
            .Select(project => new ProjectDto(
                project.Id,
                project.Name,
                project.Description,
                project.TeamId))
            .ToArray();
    }
}

public enum AddTeamMemberStatus
{
    Added,
    TeamNotFound,
    AlreadyMember
}

public sealed record AddTeamMemberResult(
    AddTeamMemberStatus Status,
    TeamMemberDto? Member = null);
