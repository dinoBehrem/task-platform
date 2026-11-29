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
existing_milestone=$(gh api "/repos/$repo/milestones?state=all&per_page=100" \ --jq ".[] | select(.title == \"$MILESTONE\") | .number")

if [ -n "$existing_milestone" ]; then
  echo "Milestone '$MILESTONE' already exists with number: $existing_milestone"
else
  # Create the milestone if it doesn't exist
  gh api -X POST "/repos/$repo/milestones" -f title="$MILESTONE"  -f description="REST foundation: Project Service, SQL Server, nginx, Docker Compose and CI. Time-box: 20-30 h." -f state=open >/dev/null
  echo "Milestone '$MILESTONE' created successfully."
fi

count=$(gh issue list repo "$repo" --milestone "$MILESTONE" --state all --json number | jq length)

if [ "$count" -eq 0 ]; then
  echo "No issues found for milestone '$MILESTONE'."
else
  echo "Found $count issues for milestone '$MILESTONE'."
fi

new_issue() {
    gh issue create --repo "$repo" --title "$1" --body-file - >/dev/null --milestone "$MILESTONE"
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

