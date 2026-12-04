using Microsoft.EntityFrameworkCore;
using ProjectService.Domain.Teams;
using ProjectService.Infrastructure.Persistence;
using ProjectService.Infrastructure.Persistence.Repositories;
using Testcontainers.MsSql;
using Xunit;

namespace ProjectService.IntegrationTests.Infrastructure;

public sealed class TeamRepositorySqlServerTests : IAsyncLifetime
{
    private readonly MsSqlContainer sqlServer = new MsSqlBuilder(
            "mcr.microsoft.com/mssql/server:2022-latest")
        .Build();

    private ProjectDbContext dbContext = null!;

    public async Task InitializeAsync()
    {
        await sqlServer.StartAsync();

        var options = new DbContextOptionsBuilder<ProjectDbContext>()
            .UseSqlServer(sqlServer.GetConnectionString())
            .Options;

        dbContext = new ProjectDbContext(options);
        await dbContext.Database.MigrateAsync();
    }

    public async Task DisposeAsync()
    {
        try
        {
            if (dbContext is not null)
            {
                await dbContext.DisposeAsync();
            }
        }
        finally
        {
            await sqlServer.DisposeAsync();
        }
    }

    [Fact]
    public async Task AddAsync_PersistsTeamInSqlServer()
    {
        var team = new Team
        {
            Id = Guid.NewGuid(),
            Name = "SQL Server Platform"
        };
        var repository = new TeamRepository(dbContext);

        await repository.AddAsync(team, CancellationToken.None);

        dbContext.ChangeTracker.Clear();
        var persisted = await repository.GetByIdAsync(team.Id, CancellationToken.None);

        Assert.NotNull(persisted);
        Assert.Equal(team.Id, persisted.Id);
        Assert.Equal(team.Name, persisted.Name);
    }
}
