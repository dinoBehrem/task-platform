using ProjectService.Application;
using ProjectService.Infrastructure;

namespace ProjectService.Api.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddProjectService(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddApplication();
        services.AddInfrastructure(configuration);
        return services;
    }
}
