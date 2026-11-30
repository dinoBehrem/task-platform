using ProjectService.Api.Endpoints.Projects;

namespace ProjectService.Api.Endpoints;

public static class EndpointRouteBuilderExtensions
{
    public static IEndpointRouteBuilder MapEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapProjectEndpoints();
        endpoints.MapHealthChecks("/health");
        return endpoints;
    }
}
