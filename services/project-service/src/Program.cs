using ProjectService.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

Project[] projects =
[
    new("1", "Task Platform", "Active"),
    new("2", "Phase 1 Lab", "Planning")
];

app.MapGet("/api/projects", () => Results.Ok(projects))
    .WithName("GetProjects")
    .WithSummary("Get projects")
    .Produces<Project[]>(StatusCodes.Status200OK);

app.Run();
