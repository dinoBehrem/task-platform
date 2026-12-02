namespace ProjectService.Api.Endpoints.Projects;

public sealed record CreateProjectRequest(string Name, string? Description, Guid TeamId);
