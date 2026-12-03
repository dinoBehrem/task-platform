set -euo pipefail

MILESTONE="Phase 1"

command -v gh >/dev/null 2>&1 || {
  echo >&2 "GitHub CLI (gh) is required but not installed. Please install it from https://cli.github.com/ and try again."
  exit 1
}

gh auth status >/dev/null 2>&1 || {
  echo >&2 "You are not authenticated with GitHub CLI. Please run 'gh auth login' to authenticate and try again."
  exit 1
}

repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner)

# Check if the milestone already exists
existing_milestone=$(gh api "repos/$repo/milestones?state=all&per_page=100" --jq ".[] | select(.title == \"$MILESTONE\") | .number")

if [ -n "$existing_milestone" ]; then
  echo "Milestone '$MILESTONE' already exists with number: $existing_milestone"
else
  # Create the milestone if it doesn't exist
  gh api -X POST "repos/$repo/milestones" -f title="$MILESTONE"  -f description="REST foundation: Project Service, SQL Server, nginx, Docker Compose and CI. Time-box: 20-30 h." -f state=open >/dev/null
  echo "Milestone '$MILESTONE' created successfully."
fi

count=$(gh issue list --repo "$repo" --milestone "$MILESTONE" --state all --json number --jq 'length')

if [ "$count" -eq 0 ]; then
  echo "No issues found for milestone '$MILESTONE'."
else
  echo "Found $count issues for milestone '$MILESTONE'."
fi

new_issue() {
    gh issue create --repo "$repo" --title "$1" --milestone "$MILESTONE" --body-file - >/dev/null
    echo "Issue '$1' created successfully."
}

new_issue "Repo and Project Service skeleton"<<'EOF'
Set up the repository layout and a minimal ASP.NET Core API.

***Tasks***
- [ ] Folders from the README: `frontend/`, `services/`, `docs/`, `contracts/`, `infrastructure/`, `labs/`
- [ ] `README.md`, a `.gitignore` for .NET and Node, and `labs/_template.md`
- [ ] ASP.NET Core Web API in `services/project-service/src`
- [ ] `GET /api/projects` endpoint returning a list of projects (can be hardcoded for now)

***Done when*** `dotnet watch` runs successfully and `GET /api/projects` returns a JSON array of projects.
EOF

new_issue "SQL Server and EF Core"<<'EOF'
Store project data in a SQL Server database using Entity Framework Core.

***Tasks***
- [ ] `sqlserver` service in `infrastructure/docker-compose.yml`, with a named volume for data persistence
- [ ] 'docker.compose.override.yml' for local development, with a `sqlserver` service using the official SQL Server image with port 1433 exposed
- [ ] `.env.example` with dev-only SA password; copy to `.env` for local development and add `.env` to `.gitignore`
- [ ] `Project` entity and DbContext, and first migration to create the database schema
- [ ] `GET /api/projects` endpoint returns data from the database

***Done when*** `a project added to the database is returned by `GET /api/projects`.``
EOF

new_issue "Run the Project Service in Docker compose"<<'EOF'
Run the API and SQL Server together in Docker Compose for local development, talking over a private network.

***Tasks***
- [ ] `Dockerfile` for the API: build with the SDK image, run with the ASP.NET image
- [ ] `project-api` service in Compose that reaches SQL Server by its service name `sqlserver`, not `localhost`
- [ ] Apply migrations on startup, and note the trade-off for the lab note 
- [ ] Healthcheck endpoint, plus Compose health checks so that API waits for SQL Server to be ready before starting
- [ ] `GET /api/projects` endpoint returns data from the database

***Done when*** `docker-compose up` starts both services and `GET /api/projects` returns data from the database.
EOF

new_issue "Angular app behind the nginx"<<'EOF'
Show projects in the browser, served as proxied by nginx.

***Tasks***
- [ ] Angular app in `frontend/angular-app`, with a project list page
- [ ] `proxy.conf.json` forwading `/api` during `ng serve` 
- [ ] `Dockerfile` that builds the Angular app and serves it with nginx
- [ ] `nginx.conf` serve the app (falling back to `index.html`) and proxy `/api` to the API service
- [ ] `nginx` service in Compose, the only service publishing a port (8080)

***Done when*** http://localhost:8080 shows the Angular app and the project list is fetched from the API.
EOF

new_issue "CI with GitHub Actions" <<'EOF'
Build and test the Project Service on every push and pull request.

Tasks

 [ ] Workflow file .github/workflows/project-service.yml
 [ ] Triggers: pushes to main and pull requests, filtered to services/project-service/**
 [ ] Steps: check out, set up .NET, restore, build, test
 [ ] Optional: protect main so merging needs a green check (free on public repositories)

Done when a pull request shows a green check from the workflow.
EOF

new_issue "Teams and membership" <<'EOF'
Model teams and who belongs to them.

Tasks

 [ ] Team and Membership entities; each project belongs to a team
 [ ] Migration for the new tables
 [ ] Endpoints to create and list teams, add and remove members, and list a team’s projects

Done when teams, members and team projects can be managed through the API.
EOF

new_issue "Validation and error responses" <<'EOF'
Reject bad input clearly and use the right status codes.

Tasks

 [ ] Validate input: required fields and maximum lengths
 [ ] Return errors as Problem Details
 [ ] Status codes: 201 with a Location header on create, 400 for invalid input, 404 for unknown IDs
 [ ] Angular “create project” form that shows the field errors from the response

Done when an invalid create request shows field errors in the form and saves nothing.
EOF

new_issue "Offset pagination" <<'EOF'
Return projects one page at a time.

Tasks

 [ ] page and pageSize query parameters, with a maximum page size
 [ ] Response with the items and the total count
 [ ] Stable ordering (sort by a unique key) so pages don’t overlap
 [ ] Next and previous buttons in the Angular list

Done when GET /api/projects?page=2&pageSize=10 returns the second page and oversized page sizes are capped.
EOF

new_issue "Unit and integration tests" <<'EOF'
Write one test of each kind, as a pattern to copy in later phases.

Tasks

 [ ] xUnit test project in services/project-service/tests
 [ ] One unit test for validation
 [ ] One integration test against a real SQL Server using Testcontainers
 [ ] Both tests run in CI

Done when dotnet test passes locally and in CI.
EOF

new_issue "OpenAPI document and .http files" <<'EOF'
Make the API easy to explore and test by hand.

Tasks

 [ ] Generate the OpenAPI document and serve it in Development
 [ ] Optional: a UI to browse it, such as Swagger UI or Scalar
 [ ] .http file covering every endpoint, including the error cases

Done when every endpoint is documented and can be called from the .http file.
EOF

new_issue "Experiment and lab note" <<'EOF'
Close Phase 1 with an experiment and a write-up.

Tasks

 [ ] Stop the SQL Server container and watch the health check and the API’s error responses
 [ ] Start it again and confirm the API recovers on its own
 [ ] Write labs/01-rest-foundation.md from the template
 [ ] Tick Phase 1 in the README roadmap and close the milestone

Done when the lab note is merged.
EOF

new_issue "Continuous Delivery (CD) for Project Service" <<'EOF'
Implement Continuous Delivery (CD) for Project Service using GitHub Actions and a Docker container registry.

Tasks
 [ ] Configure access to the selected Docker registry
 [ ] Configure GitHub Actions secrets for registry authentication
 [ ] Create a separate GitHub Actions workflow for publishing Docker images (`project-service-cd.yml`)
 [ ] Configure required GitHub Actions permissions
 [ ] Build the Project Service Docker image after changes are merged into `main`
 [ ] Authenticate with the Docker registry
 [ ] Publish the Docker image to the registry
 [ ] Add image tags:
   [ ] Commit SHA (`sha-<short-sha>`)
   [ ] `latest` for the latest successful build from `main`
 [ ] Ensure images are not published for pull requests
 [ ] Add Docker image metadata and labels
 [ ] Document how to pull and run the published image in `README.md`

***Done when***
Merging changes into `main` automatically builds and publishes the Project Service Docker image to the configured registry. The image can be pulled and run using Docker, and each published image can be traced back to its source commit.
EOF

echo "Done. See the milestone at https://github.com/$repo/milestones"
