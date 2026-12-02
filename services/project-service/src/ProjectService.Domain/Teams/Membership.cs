namespace ProjectService.Domain.Teams;

public sealed class Membership
{
    public Guid Id { get; set; }

    public Guid TeamId { get; set; }

    public Guid UserId { get; set; }

    public string Role { get; set; } = string.Empty;

    public Team? Team { get; set; }
}
