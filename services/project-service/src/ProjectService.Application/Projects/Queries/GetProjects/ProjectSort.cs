namespace ProjectService.Application.Projects.Queries.GetProjects;

public enum ProjectSortColumn
{
    Id,
    Name,
    Description,
    TeamName
}

public enum ProjectSortDirection
{
    Asc,
    Desc
}

public sealed record ProjectSort(ProjectSortColumn Column, ProjectSortDirection Direction)
{
    public static ProjectSort Default { get; } = new(ProjectSortColumn.Id, ProjectSortDirection.Asc);
}
