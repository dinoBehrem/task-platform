namespace ProjectService.Application.Teams.DTOs;

public sealed record TeamMemberDto(Guid Id, Guid TeamId, Guid UserId, string Role);
