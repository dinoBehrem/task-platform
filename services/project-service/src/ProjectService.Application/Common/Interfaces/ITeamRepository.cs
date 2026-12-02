using ProjectService.Domain.Teams;

namespace ProjectService.Application.Common.Interfaces;

public interface ITeamRepository
{
    Task<IReadOnlyList<Team>> GetAllAsync(CancellationToken cancellationToken);

    Task<Team?> GetByIdAsync(Guid teamId, CancellationToken cancellationToken);

    Task AddAsync(Team team, CancellationToken cancellationToken);

    Task<Membership?> GetMembershipAsync(
        Guid teamId,
        Guid userId,
        CancellationToken cancellationToken);

    Task AddMembershipAsync(Membership membership, CancellationToken cancellationToken);

    Task<bool> RemoveMembershipAsync(
        Guid teamId,
        Guid userId,
        CancellationToken cancellationToken);
}
