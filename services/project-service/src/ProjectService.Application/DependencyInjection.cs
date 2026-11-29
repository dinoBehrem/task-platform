using Microsoft.Extensions.DependencyInjection;
using ProjectService.Application.Projects.Queries.GetProjects;

namespace ProjectService.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<GetProjectsHandler>();
        return services;
    }
}
