using ProjectService.Domain.Projects;

namespace ProjectService.Domain.Teams;

public sealed class Team
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public ICollection<Project> Projects { get; set; } = [];

    public ICollection<Membership> Memberships { get; set; } = [];
}
