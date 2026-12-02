using Microsoft.EntityFrameworkCore;
using ProjectService.Application.Common.Interfaces;
using ProjectService.Domain.Teams;

namespace ProjectService.Infrastructure.Persistence.Repositories;

public sealed class TeamRepository(ProjectDbContext dbContext) : ITeamRepository
{
    public async Task<IReadOnlyList<Team>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await dbContext.Teams
            .AsNoTracking()
            .ToListAsync(cancellationToken);
    }

    public async Task<Team?> GetByIdAsync(Guid teamId, CancellationToken cancellationToken)
    {
        return await dbContext.Teams
            .AsNoTracking()
            .FirstOrDefaultAsync(team => team.Id == teamId, cancellationToken);
    }

    public async Task AddAsync(Team team, CancellationToken cancellationToken)
    {
        await dbContext.Teams.AddAsync(team, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task<Membership?> GetMembershipAsync(
        Guid teamId,
        Guid userId,
        CancellationToken cancellationToken)
    {
        return await dbContext.Memberships
            .AsNoTracking()
            .FirstOrDefaultAsync(
                membership => membership.TeamId == teamId && membership.UserId == userId,
                cancellationToken);
    }

    public async Task AddMembershipAsync(
        Membership membership,
        CancellationToken cancellationToken)
    {
        await dbContext.Memberships.AddAsync(membership, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task<bool> RemoveMembershipAsync(
        Guid teamId,
        Guid userId,
        CancellationToken cancellationToken)
    {
        var membership = await dbContext.Memberships
            .FirstOrDefaultAsync(
                item => item.TeamId == teamId && item.UserId == userId,
                cancellationToken);

        if (membership is null)
        {
            return false;
        }

        dbContext.Memberships.Remove(membership);
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }
}
