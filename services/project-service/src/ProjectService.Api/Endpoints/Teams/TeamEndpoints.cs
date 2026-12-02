using ProjectService.Application.Projects.DTOs;
using ProjectService.Application.Teams;
using ProjectService.Application.Teams.DTOs;

namespace ProjectService.Api.Endpoints.Teams;

public static class TeamEndpoints
{
    public static IEndpointRouteBuilder MapTeamEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapPost("/api/teams", async (
            CreateTeamRequest request,
            TeamManagementHandler handler,
            CancellationToken cancellationToken) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name) || request.Name.Length > 200)
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    [nameof(request.Name)] = ["Name is required and must be 200 characters or fewer."]
                });
            }

            var team = await handler.CreateTeamAsync(request.Name.Trim(), cancellationToken);
            return Results.Created($"/api/teams/{team.Id}", team);
        })
            .WithName("CreateTeam")
            .WithSummary("Create a team")
            .Produces<TeamDto>(StatusCodes.Status201Created)
            .ProducesValidationProblem();

        endpoints.MapGet("/api/teams", async (
            TeamManagementHandler handler,
            CancellationToken cancellationToken) =>
        {
            var teams = await handler.GetTeamsAsync(cancellationToken);
            return Results.Ok(teams);
        })
            .WithName("GetTeams")
            .WithSummary("List teams")
            .Produces<IReadOnlyList<TeamDto>>(StatusCodes.Status200OK);

        endpoints.MapGet("/api/teams/{teamId}", async (
            string teamId,
            TeamManagementHandler handler,
            CancellationToken cancellationToken) =>
        {
            if (!Guid.TryParse(teamId, out var parsedTeamId))
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    [nameof(teamId)] = ["TeamId must be a valid GUID."]
                });
            }

            var team = await handler.GetTeamAsync(parsedTeamId, cancellationToken);
            return team is null
                ? ProblemDetailsResults.NotFound($"Team '{parsedTeamId}' was not found.")
                : Results.Ok(team);
        })
            .WithName("GetTeam")
            .WithSummary("Get a team")
            .Produces<TeamDto>(StatusCodes.Status200OK)
            .ProducesProblem(StatusCodes.Status404NotFound);

        endpoints.MapPost("/api/teams/{teamId}/members", async (
            string teamId,
            AddTeamMemberRequest request,
            TeamManagementHandler handler,
            CancellationToken cancellationToken) =>
        {
            if (!Guid.TryParse(teamId, out var parsedTeamId))
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    [nameof(teamId)] = ["TeamId must be a valid GUID."]
                });
            }

            if (request.UserId == Guid.Empty)
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    [nameof(request.UserId)] = ["UserId must be a non-empty GUID."]
                });
            }

            if (string.IsNullOrWhiteSpace(request.Role) || request.Role.Length > 50)
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    [nameof(request.Role)] = ["Role is required and must be 50 characters or fewer."]
                });
            }

            var result = await handler.AddMemberAsync(
                parsedTeamId,
                request.UserId,
                request.Role.Trim(),
                cancellationToken);

            return result.Status switch
            {
                AddTeamMemberStatus.TeamNotFound => ProblemDetailsResults.NotFound(
                    $"Team '{parsedTeamId}' was not found."),
                AddTeamMemberStatus.AlreadyMember => ProblemDetailsResults.Conflict(
                    $"User '{request.UserId}' is already a member of team '{parsedTeamId}'."),
                AddTeamMemberStatus.Added => Results.Created(
                    $"/api/teams/{parsedTeamId}/members/{request.UserId}",
                    result.Member ?? throw new InvalidOperationException(
                        "A successful member-add operation must return the created membership.")),
                _ => throw new InvalidOperationException($"Unexpected member-add status: {result.Status}.")
            };
        })
            .WithName("AddTeamMember")
            .WithSummary("Add a member to a team")
            .Produces<TeamMemberDto>(StatusCodes.Status201Created)
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status404NotFound)
            .ProducesProblem(StatusCodes.Status409Conflict);

        endpoints.MapDelete("/api/teams/{teamId}/members/{userId}", async (
            string teamId,
            string userId,
            TeamManagementHandler handler,
            CancellationToken cancellationToken) =>
        {
            if (!Guid.TryParse(teamId, out var parsedTeamId))
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    [nameof(teamId)] = ["TeamId must be a valid GUID."]
                });
            }

            if (!Guid.TryParse(userId, out var parsedUserId))
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    [nameof(userId)] = ["UserId must be a valid GUID."]
                });
            }

            var removed = await handler.RemoveMemberAsync(parsedTeamId, parsedUserId, cancellationToken);
            return removed
                ? Results.NoContent()
                : ProblemDetailsResults.NotFound(
                    $"Membership for user '{parsedUserId}' in team '{parsedTeamId}' was not found.");
        })
            .WithName("RemoveTeamMember")
            .WithSummary("Remove a member from a team")
            .Produces(StatusCodes.Status204NoContent)
            .ProducesProblem(StatusCodes.Status404NotFound);

        endpoints.MapGet("/api/teams/{teamId}/projects", async (
            string teamId,
            TeamManagementHandler handler,
            CancellationToken cancellationToken) =>
        {
            if (!Guid.TryParse(teamId, out var parsedTeamId))
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    [nameof(teamId)] = ["TeamId must be a valid GUID."]
                });
            }

            var projects = await handler.GetTeamProjectsAsync(parsedTeamId, cancellationToken);
            return projects is null
                ? ProblemDetailsResults.NotFound($"Team '{parsedTeamId}' was not found.")
                : Results.Ok(projects);
        })
            .WithName("GetTeamProjects")
            .WithSummary("List a team's projects")
            .Produces<IReadOnlyList<ProjectDto>>(StatusCodes.Status200OK)
            .ProducesProblem(StatusCodes.Status404NotFound);

        return endpoints;
    }
}
