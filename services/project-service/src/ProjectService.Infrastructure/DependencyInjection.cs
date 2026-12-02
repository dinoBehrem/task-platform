using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using ProjectService.Application.Common.Interfaces;
using ProjectService.Infrastructure.Persistence;
using ProjectService.Infrastructure.Persistence.Repositories;

namespace ProjectService.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure
    (
        this IServiceCollection services,
        IConfiguration configuration
    )
    {
        var connectionString = configuration.GetConnectionString("ProjectDatabase")
            ?? throw new InvalidOperationException("Connection string 'ProjectDatabase' is not configured.");

        services.AddDbContext<ProjectDbContext>(options => options.UseSqlServer(connectionString));
        services.AddScoped<IProjectRepository, ProjectRepository>();
        services.AddScoped<ITeamRepository, TeamRepository>();
        return services;
    }
}
