using ProjectService.Api.Endpoints.Projects;
using ProjectService.Api.Endpoints.Teams;

namespace ProjectService.Api.Endpoints;

public static class EndpointRouteBuilderExtensions
{
    public static IEndpointRouteBuilder MapEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapProjectEndpoints();
        endpoints.MapTeamEndpoints();
        endpoints.MapHealthChecks("/health")
            .WithName("Health")
            .WithSummary("Health check")
            .WithTags("Health");
        return endpoints;
    }
}
