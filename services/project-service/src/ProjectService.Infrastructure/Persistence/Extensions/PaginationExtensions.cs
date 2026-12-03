using Microsoft.EntityFrameworkCore;
using ProjectService.Application.Common.Models;

namespace ProjectService.Infrastructure.Persistence.Extensions;

public static class PaginationExtensions
{
    public static async Task<PaginatedList<T>> ToPaginatedListAsync<T>(
        this IQueryable<T> query,
        PaginationQuery pagination,
        CancellationToken cancellationToken)
    {
        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .Skip(pagination.Skip)
            .Take(pagination.PageSize)
            .ToListAsync(cancellationToken);

        return new PaginatedList<T>(
            items,
            pagination.Page,
            pagination.PageSize,
            totalCount);
    }
}
