namespace ProjectService.Application.Projects.DTOs;

public sealed record ProjectDto
(
    Guid Id, 
    string Name, 
    string Description, 
    Guid TeamId = default
);
