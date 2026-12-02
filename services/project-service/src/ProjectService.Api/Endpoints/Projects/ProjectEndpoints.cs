using ProjectService.Application.Projects.DTOs;
using ProjectService.Application.Projects.Queries.GetProjects;
using ProjectService.Application.Teams;
using ProjectService.Api.Endpoints;
using FluentValidation;

namespace ProjectService.Api.Endpoints.Projects;

public static class ProjectEndpoints
{
    public static IEndpointRouteBuilder MapProjectEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapPost("/api/projects", async (
            CreateProjectRequest request,
            TeamManagementHandler handler,
            IValidator<CreateProjectRequest> validator,
            CancellationToken cancellationToken) =>
        {
            var validation = await validator.ValidateAsync(request, cancellationToken);
            if (!validation.IsValid)
            {
                return ProblemDetailsResults.Validation(validation);
            }

            var project = await handler.CreateProjectAsync(
                request.TeamId,
                request.Name.Trim(),
                request.Description?.Trim() ?? string.Empty,
                cancellationToken);

            return project is null
                ? ProblemDetailsResults.NotFound($"Team '{request.TeamId}' was not found.")
                : Results.Created($"/api/projects/{project.Id}", project);
        })
            .WithName("CreateProject")
            .WithSummary("Create a project")
            .Produces<ProjectDto>(StatusCodes.Status201Created)
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status404NotFound);

        endpoints.MapGet("/api/projects", async (
            GetProjectsHandler handler,
            CancellationToken cancellationToken) =>
        {
            var projects = await handler.Handle(new GetProjectsQuery(), cancellationToken);
            return Results.Ok(projects);
        })
            .WithName("GetProjects")
            .WithSummary("Get projects")
            .Produces<IReadOnlyList<ProjectDto>>(StatusCodes.Status200OK);

        return endpoints;
    }
}
