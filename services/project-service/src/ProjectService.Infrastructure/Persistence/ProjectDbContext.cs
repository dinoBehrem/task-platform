using Microsoft.EntityFrameworkCore;
using ProjectService.Domain.Projects;

namespace ProjectService.Infrastructure.Persistence;

public sealed class ProjectDbContext(DbContextOptions<ProjectDbContext> options) : DbContext(options)
{
    public DbSet<Project> Projects => Set<Project>();
}
