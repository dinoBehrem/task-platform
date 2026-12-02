using Microsoft.EntityFrameworkCore;
using ProjectService.Domain.Projects;
using ProjectService.Domain.Teams;

namespace ProjectService.Infrastructure.Persistence;

public sealed class ProjectDbContext(DbContextOptions<ProjectDbContext> options) : DbContext(options)
{
    public DbSet<Project> Projects => Set<Project>();

    public DbSet<Team> Teams => Set<Team>();

    public DbSet<Membership> Memberships => Set<Membership>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Team>(team =>
        {
            team.HasKey(entity => entity.Id);
            team.Property(entity => entity.Name)
                .IsRequired()
                .HasMaxLength(100);
            team.HasMany(entity => entity.Projects)
                .WithOne(entity => entity.Team)
                .HasForeignKey(project => project.TeamId)
                .OnDelete(DeleteBehavior.Restrict);
            team.HasMany(entity => entity.Memberships)
                .WithOne(entity => entity.Team)
                .HasForeignKey(entity => entity.TeamId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Project>(project =>
        {
            project.HasKey(entity => entity.Id);
            project.Property(entity => entity.Name)
                .IsRequired()
                .HasMaxLength(100);
            project.Property(entity => entity.Description)
                .IsRequired()
                .HasMaxLength(1000);
            project.Property(entity => entity.TeamId)
                .IsRequired();
        });

        modelBuilder.Entity<Membership>(membership =>
        {
            membership.HasKey(entity => entity.Id);
            membership.Property(entity => entity.Role)
                .IsRequired()
                .HasMaxLength(50);
            membership.HasIndex(entity => new { entity.TeamId, entity.UserId })
                .IsUnique();
        });
    }
}
