# Task Platform

The Task Platform is a phased project for learning REST APIs, SQL Server, Angular, Docker, and CI.

## Repository layout

- `frontend/` - Angular applications
- `services/` - backend services
- `docs/` - project documentation
- `contracts/` - API and integration contracts
- `infrastructure/` - Docker Compose and infrastructure configuration
- `labs/` - hands-on lab notes

## Phase 1 roadmap

- [ ] Repo and Project Service skeleton
- [ ] SQL Server and EF Core
- [ ] Run the Project Service in Docker Compose
- [ ] Angular app behind nginx
- [ ] CI with GitHub Actions

## Run the Project Service

```powershell
cd services/project-service/src
dotnet watch
```

The API is available at `http://localhost:5049`. Fetch projects from:

```text
GET http://localhost:5049/api/projects
```
