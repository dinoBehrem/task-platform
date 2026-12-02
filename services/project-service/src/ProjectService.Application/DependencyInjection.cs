using Microsoft.Extensions.DependencyInjection;
using ProjectService.Application.Projects.Queries.GetProjects;
using ProjectService.Application.Teams;

namespace ProjectService.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<GetProjectsHandler>();
        services.AddScoped<TeamManagementHandler>();
        return services;
    }
}
