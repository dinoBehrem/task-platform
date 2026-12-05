using ProjectService.Application.Projects.DTOs;
using ProjectService.Application.Common.Models;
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
            .WithTags("Projects")
            .Produces<ProjectDto>(StatusCodes.Status201Created)
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status404NotFound);

        endpoints.MapGet("/api/projects", async (
            GetProjectsHandler handler,
            CancellationToken cancellationToken,
            int page = PaginationQuery.DefaultPage,
            int pageSize = PaginationQuery.DefaultPageSize,
            string sortBy = "id",
            ProjectSortDirection sortDirection = ProjectSortDirection.Asc) =>
        {
            var errors = new Dictionary<string, string[]>();
            if (!TryParseSortColumn(sortBy, out var sortColumn))
            {
                errors["sortBy"] = ["Supported values are id, name, description, and teamName."];
            }

            if (!Enum.IsDefined(sortDirection))
            {
                errors["sortDirection"] = ["Supported values are Asc and Desc."];
            }

            if (errors.Count > 0)
            {
                return Results.ValidationProblem(errors);
            }

            var projects = await handler.Handle(
                new GetProjectsQuery(
                    new PaginationQuery(page, pageSize),
                    new ProjectSort(sortColumn, sortDirection)),
                cancellationToken);
            return Results.Ok(projects);
        })
            .WithName("GetProjects")
            .WithSummary("Get projects")
            .WithTags("Projects")
            .WithDescription(
                $"Returns a page of projects. Page defaults to {PaginationQuery.DefaultPage}; " +
                $"pageSize defaults to {PaginationQuery.DefaultPageSize} and is capped at {PaginationQuery.MaxPageSize}. " +
                "sortBy accepts id, name, description, or teamName; sortDirection accepts Asc or Desc.")
            .ProducesValidationProblem()
            .Produces<PaginatedList<ProjectDto>>(StatusCodes.Status200OK);

        return endpoints;
    }

    private static bool TryParseSortColumn(string value, out ProjectSortColumn column)
    {
        switch (value.ToLowerInvariant())
        {
            case "id":
                column = ProjectSortColumn.Id;
                return true;
            case "name":
                column = ProjectSortColumn.Name;
                return true;
            case "description":
                column = ProjectSortColumn.Description;
                return true;
            case "teamname":
                column = ProjectSortColumn.TeamName;
                return true;
            default:
                column = default;
                return false;
        }
    }

}
