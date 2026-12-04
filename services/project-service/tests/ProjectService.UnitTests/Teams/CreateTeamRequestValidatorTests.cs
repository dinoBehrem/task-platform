using ProjectService.Api.Endpoints.Teams;
using Xunit;

namespace ProjectService.UnitTests.Teams;

public sealed class CreateTeamRequestValidatorTests
{
    [Fact]
    public async Task Validate_RejectsEmptyName()
    {
        var validator = new CreateTeamRequestValidator();

        var result = await validator.ValidateAsync(new CreateTeamRequest(" "));

        Assert.False(result.IsValid);
        Assert.Contains(
            result.Errors,
            error => error.PropertyName == nameof(CreateTeamRequest.Name) &&
                     error.ErrorMessage == "Name is required.");
    }
}
