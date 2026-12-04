namespace ProjectService.Application.Common.Models;

/// <summary>Defines the page requested from a list endpoint.</summary>
public sealed record PaginationQuery
{
    public const int DefaultPage = 1;
    public const int DefaultPageSize = 10;
    public const int MaxPageSize = 100;

    public int Page { get; }

    public int PageSize { get; }

    public int Skip => (int)Math.Min((long)(Page - 1) * PageSize, int.MaxValue);

    public PaginationQuery(int page = DefaultPage, int pageSize = DefaultPageSize)
    {
        Page = Math.Max(page, 1);
        PageSize = Math.Clamp(pageSize, 1, MaxPageSize);
    }
}
