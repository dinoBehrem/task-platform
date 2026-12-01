using ProjectService.Application.Common.Interfaces;
using ProjectService.Application.Projects.DTOs;

namespace ProjectService.Application.Projects.Queries.GetProjects;

public sealed class GetProjectsHandler(IProjectRepository projectRepository)
{
    public async Task<IReadOnlyList<ProjectDto>> Handle
    (
        GetProjectsQuery query,
        CancellationToken cancellationToken
    )
    {
        var projects = await projectRepository.GetAllAsync(cancellationToken);
        return projects
            .Select(project => 
                new ProjectDto
                (
                    project.Id, 
                    project.Name, 
                    project.Description, 
                    project.TeamId
                ))
            .ToArray();
    }
}
