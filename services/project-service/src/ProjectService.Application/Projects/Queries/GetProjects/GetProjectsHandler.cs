using ProjectService.Application.Common.Interfaces;
using ProjectService.Application.Common.Models;
using ProjectService.Application.Projects.DTOs;

namespace ProjectService.Application.Projects.Queries.GetProjects;

public sealed class GetProjectsHandler(IProjectRepository projectRepository)
{
    public async Task<PaginatedList<ProjectDto>> Handle
    (
        GetProjectsQuery query,
        CancellationToken cancellationToken
    )
    {
        var page = await projectRepository.GetProjectsAsync(
            query.Pagination,
            query.Sort,
            cancellationToken);
        var projects = page.Items
            .Select(project =>
                new ProjectDto
                (
                    project.Id,
                    project.Name,
                    project.Description,
                    project.TeamId
                ))
            .ToArray();

        return new PaginatedList<ProjectDto>(
            projects,
            page.Page,
            page.PageSize,
            page.TotalCount);
    }
}
