using FluentValidation;

namespace ProjectService.Api.Endpoints.Teams;

public sealed class AddTeamMemberRequestValidator : AbstractValidator<AddTeamMemberRequest>
{
    public AddTeamMemberRequestValidator()
    {
        RuleFor(request => request.UserId)
            .NotEmpty()
            .WithMessage("UserId must be a non-empty GUID.");

        RuleFor(request => request.Role)
            .NotEmpty()
            .WithMessage("Role is required.")
            .MaximumLength(50)
            .WithMessage("Role must be 50 characters or fewer.");
    }
}
