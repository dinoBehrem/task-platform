using ProjectService.Domain.Teams;

namespace ProjectService.Domain.Projects;

public sealed class Project
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public Guid TeamId { get; set; }

    public Team? Team { get; set; }
}
