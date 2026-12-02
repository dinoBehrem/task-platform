namespace ProjectService.Api.Endpoints.Teams;

public sealed record AddTeamMemberRequest(Guid UserId, string Role);
