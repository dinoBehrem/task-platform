using FluentValidation;

namespace ProjectService.Api.Endpoints.Projects;

public sealed class CreateProjectRequestValidator : AbstractValidator<CreateProjectRequest>
{
    public CreateProjectRequestValidator()
    {
        RuleFor(request => request.Name)
            .NotEmpty()
            .WithMessage("Name is required.")
            .MaximumLength(100)
            .WithMessage("Name must be 100 characters or fewer.");

        RuleFor(request => request.Description)
            .MaximumLength(1000)
            .When(request => request.Description is not null)
            .WithMessage("Description must be 1000 characters or fewer.");

        RuleFor(request => request.TeamId)
            .NotEmpty()
            .WithMessage("TeamId must be a non-empty GUID.");
    }
}
