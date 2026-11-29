using ProjectService.Application.Projects.DTOs;
using ProjectService.Application.Projects.Queries.GetProjects;

namespace ProjectService.Api.Endpoints.Projects;

public static class ProjectEndpoints
{
    public static IEndpointRouteBuilder MapProjectEndpoints(this IEndpointRouteBuilder endpoints)
    {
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
