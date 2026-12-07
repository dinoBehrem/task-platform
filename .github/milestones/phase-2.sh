#!/usr/bin/env bash
# Creates the "Phase 2" milestone and its 11 issues with the GitHub CLI (gh).
#
# Run it from inside your cloned repository:
#   bash create-phase2-issues.sh
# or point it at a repository explicitly:
#   GH_REPO=your-user/task-platform bash create-phase2-issues.sh
#
# On Windows, run it from Git Bash.
set -euo pipefail

MILESTONE="Phase 2"

command -v gh >/dev/null || { echo "GitHub CLI (gh) is not installed: https://cli.github.com"; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "Not logged in to GitHub. Run: gh auth login"; exit 1; }

repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
echo "Repository: $repo"

# Create the milestone unless it already exists.
existing=$(gh api "repos/$repo/milestones?state=all&per_page=100" \
  --jq ".[] | select(.title == \"$MILESTONE\") | .number")
if [ -z "$existing" ]; then
  gh api "repos/$repo/milestones" -f title="$MILESTONE" \
    -f description="GraphQL and MongoDB: Task Service, GraphQL schema, cursor pagination and the Angular GraphQL client. Time-box: 15-20 h." \
    >/dev/null
  echo "Created milestone: $MILESTONE"
else
  echo "Milestone already exists: $MILESTONE"
fi

# Stop if the milestone already has issues, so running the script twice doesn't create duplicates.
count=$(gh issue list --repo "$repo" --milestone "$MILESTONE" --state all --json number --jq 'length')
if [ "$count" -gt 0 ]; then
  echo "\"$MILESTONE\" already has $count issue(s), so no new issues were created."
  exit 1
fi

# Usage: new_issue "Title" <<'EOF' ... body ... EOF
new_issue() {
  gh issue create --repo "$repo" --milestone "$MILESTONE" --title "$1" --body-file - >/dev/null
  echo "Created issue: $1"
}

new_issue "Task Service skeleton and GraphQL schema" <<'EOF'
Set up the Node.js service and write the GraphQL schema first. The schema is the contract between the service and its clients; the later issues implement it.

**Tasks**
- [ ] Node.js and TypeScript project in `services/task-service`, with strict mode and an `npm run dev` script that restarts on changes (for example with tsx)
- [ ] Draft the schema in `src/schema.graphql`: the `Task` type, enums for status and priority, the queries and mutations, and their input types
- [ ] A short description on each type and field (`"""..."""`), so the GraphQL IDE can show them
- [ ] Apollo Server mounted in an Express app at `/graphql`, rather than the standalone server, so you can add routes such as `/health` later
- [ ] The `tasks` query returns a few hard-coded tasks
- [ ] Optional: GraphQL Code Generator, to generate TypeScript types for the resolvers from the schema

**Done when** http://localhost:4000/graphql opens the GraphQL IDE (Apollo Sandbox) and the `tasks` query returns the hard-coded tasks.
EOF

new_issue "MongoDB and the tasks collection" <<'EOF'
Store tasks in MongoDB and decide how the documents are shaped.

**Tasks**
- [ ] `mongodb` service in `infrastructure/docker-compose.yml`, with a named volume for its data
- [ ] `docker-compose.override.yml` publishing port 27017 for local development only
- [ ] `MONGO_INITDB_ROOT_USERNAME` and `MONGO_INITDB_ROOT_PASSWORD` in `.env.example` and your `.env`, and the connection string in an environment variable such as `MONGODB_URI` (if the URI names a database, add `?authSource=admin`: the root user is stored in `admin`)
- [ ] The official MongoDB Node.js driver, with one `MongoClient` shared by the whole app (it manages a connection pool)
- [ ] Decide what to embed and what to reference. For example, embed labels in each task, and store only the project's ID, because the project belongs to the Project Service. Write down why for the lab note
- [ ] `tasks` reads a project's tasks from MongoDB, and `createTask` writes to it, setting `createdAt` on the server; expose `_id` as the GraphQL `id`
- [ ] Optional: a `$jsonSchema` validator on the collection, so MongoDB itself rejects malformed documents

**Done when** a task created in the GraphQL IDE is still there after restarting the service.
EOF

new_issue "Run the Task Service in Docker Compose" <<'EOF'
Run the Task Service and MongoDB together on the private network.

**Tasks**
- [ ] Multi-stage `Dockerfile`: compile TypeScript in a build stage, then copy the output and the production dependencies only into the final image
- [ ] Start it with `node` rather than `npm start`, and close the HTTP server and the MongoDB client on SIGTERM, so `docker compose stop` doesn't wait 10 seconds and then kill it
- [ ] `task-api` service in Compose that reaches MongoDB by its service name, `mongodb`
- [ ] A `/health` route, plus Compose health checks so `task-api` waits for a healthy `mongodb`. The mongo image includes `mongosh`; slim Node images have no curl, but a one-line `node -e` script using `fetch` works

**Done when** `docker compose up -d` starts both, and `docker compose ps` shows them healthy.
EOF

new_issue "Tasks in Angular through nginx" <<'EOF'
Show a project's tasks in the browser, with GraphQL requests going through nginx.

**Tasks**
- [ ] `nginx.conf`: a `location` for `/graphql` that forwards to `task-api:4000`, and `task-api` added to nginx's `depends_on`
- [ ] `proxy.conf.json` forwards `/graphql` too, for `ng serve`
- [ ] Apollo Angular as the GraphQL client (`ng add apollo-angular`), pointed at the relative URL `/graphql`
- [ ] A project page that lists the project's tasks, and a form that creates one
- [ ] After a task is created, update the list by refetching the query or updating Apollo's cache

**Done when** http://localhost:8080 lists a project's tasks, and a new task appears as soon as it's created.
EOF

new_issue "CI for the Task Service" <<'EOF'
Build and test the Task Service on every push and pull request.

**Tasks**
- [ ] Workflow file `.github/workflows/task-service.yml`
- [ ] Triggers: pushes to `main` and pull requests, filtered to `services/task-service/**`
- [ ] Steps: check out, set up Node.js with npm caching, `npm ci`, type-check, build, test
- [ ] If `main` is protected, don't make path-filtered checks required: a check whose workflow doesn't run stays pending and blocks the merge

**Done when** a pull request that only changes the Task Service runs this workflow, and not the Project Service one.
EOF

new_issue "Task fields, updates and filtering" <<'EOF'
Fill in the rest of the task model and the operations around it.

**Tasks**
- [ ] The remaining fields: description, status, priority, due date (a `DateTime` scalar, for example from graphql-scalars) and labels
- [ ] `updateTask`, which changes only the fields that are sent, and `deleteTask`
- [ ] Filters on `tasks` for status, priority and label, and sorting by due date, priority or creation time
- [ ] Store priority so it sorts correctly: plain strings sort alphabetically (HIGH, LOW, MEDIUM)
- [ ] Optional: a query that counts a project's tasks by status, using an aggregation pipeline (`$match`, then `$group`)

**Done when** tasks can be created, updated, filtered, sorted and deleted from the GraphQL IDE.
EOF

new_issue "Check that the project exists" <<'EOF'
The Task Service's first call to another service: reject tasks for projects that don't exist. Deleting a project will still leave its tasks behind; Phase 6 fixes that with events.

**Tasks**
- [ ] On `createTask`, call `GET /api/projects/{id}` on the Project Service
- [ ] Read its base URL from an environment variable: `http://project-api:8080` inside Compose (the Docker service name, not localhost), or `http://localhost:8080` through nginx when the Task Service runs from your IDE
- [ ] A short timeout on the call (`fetch` with `AbortSignal.timeout`), so a stuck Project Service can't hang the mutation
- [ ] A clear error for each case: the project doesn't exist, or the Project Service can't be reached

**Done when** creating a task fails with a clear error, both for an unknown project and while `project-api` is stopped.
EOF

new_issue "Validation and GraphQL errors" <<'EOF'
Reject bad input clearly, the GraphQL way. Errors thrown in resolvers come back with HTTP 200 and an `errors` array instead of Phase 1's status codes; the lab note compares the two.

**Tasks**
- [ ] Let the schema do what it can: required (non-null) arguments and enum values are checked before your resolvers run
- [ ] Validate the rest in the resolvers, such as the title's length, and return a `BAD_USER_INPUT` error with the field name in `extensions`
- [ ] Unknown IDs: `task(id)` returns null, and updating or deleting an unknown task returns a `NOT_FOUND` error
- [ ] No stack traces in responses when running in Compose. Apollo Server leaves them out when `NODE_ENV` is `production`, which also switches off introspection and the Sandbox page
- [ ] The Angular form shows the field errors from the response
- [ ] A `.http` file with a request for each operation, including the error cases

**Done when** an invalid `createTask` shows field errors in the form and saves nothing.
EOF

new_issue "Cursor pagination" <<'EOF'
Return tasks one page at a time. Unlike Phase 1's offsets, cursors stay correct while tasks are added or deleted: with offsets, deleting an item on page 1 makes page 2 skip one, because every later item moves up a place.

**Tasks**
- [ ] `tasks(first, after)` returns a connection: `nodes` plus `pageInfo { hasNextPage endCursor }`
- [ ] An opaque cursor (base64) holding the sort value and `_id`, so tasks with equal values are neither skipped nor repeated
- [ ] Fetch `first + 1` documents to know whether there's a next page, and cap `first` (for example at 50)
- [ ] Start with the default sort; cursors for the other sort options are optional
- [ ] A "Load more" button in Angular

**Done when** paging through a project's tasks shows each task exactly once, even when tasks are added or deleted between page loads.
EOF

new_issue "Unit and integration tests" <<'EOF'
One test of each kind, like Phase 1, now in Node.

**Tasks**
- [ ] Vitest (or Jest) in the Task Service
- [ ] One unit test for validation
- [ ] One integration test that starts MongoDB with Testcontainers and runs `createTask` and `tasks` against it (Apollo Server's `executeOperation` runs operations without HTTP)
- [ ] A stub instead of the real Project Service call in tests
- [ ] Both tests run in CI

**Done when** `npm test` passes locally and in CI.
EOF

new_issue "Experiment: an index for the task query, and the lab note" <<'EOF'
Close Phase 2 by measuring what an index changes, then write it up.

**Tasks**
- [ ] Seed about 100,000 tasks across a few projects with a small script (`insertMany` in batches), so the difference is measurable
- [ ] Run the main query (one project's tasks, newest first, first page) in `mongosh` with `.explain("executionStats")`, and note the plan stage, documents examined and time
- [ ] Add a compound index that matches the filter and sort, such as `{ projectId: 1, createdAt: -1, _id: -1 }`, and run the query again (expect COLLSCAN to become IXSCAN)
- [ ] Keep the index by creating it in code at startup (`createIndex` does nothing if it already exists)
- [ ] Write `labs/02-graphql-mongodb.md` from the template, including the embed-or-reference decision and how GraphQL errors compare with REST status codes
- [ ] Tick Phase 2 in the README roadmap and close the milestone

**Done when** the lab note is merged.
EOF

echo "Done. See the milestone at https://github.com/$repo/milestones"
