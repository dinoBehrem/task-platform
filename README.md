# Task Platform
 
 A small task-management platform built as a learning playground for backend, distributed-systems and DevOps basics. Three services in three languages, each owning its own data, grow phase by phase from a simple REST API into a production-like system.
 
 > **Learning project.** Each topic is built once, as a time-boxed lab, and written up in [`labs/`](labs/). The full roadmap is in the [learning plan](docs/backend_microservices_learning_plan_v2.pdf).
 
 ## Architecture
 
 ```mermaid
 flowchart LR
     user(["Team member"])
     web["nginx<br/>Angular app and reverse proxy"]
     projectSvc["Project Service<br/>ASP.NET Core · REST"]
     taskSvc["Task Service · Phase 2<br/>Node.js · GraphQL"]
     activitySvc["Activity Service · Phase 3<br/>Go · gRPC"]
     sqlDb[("SQL Server")]
     mongoDb[("MongoDB · Phase 2")]
     cassandraDb[("Cassandra · Phase 3")]
 
     user --> web
     web -->|"/api · REST"| projectSvc
     web -->|"/graphql · GraphQL"| taskSvc
     taskSvc -->|"REST"| projectSvc
     projectSvc -->|"gRPC"| activitySvc
     taskSvc -->|"gRPC"| activitySvc
     projectSvc --> sqlDb
     taskSvc --> mongoDb
     activitySvc --> cassandraDb
 ```
 
 | Part | Technology | Owns | Arrives in |
 |---|---|---|---|
 | Frontend | Angular and TypeScript, served by nginx | – | Phase 1 |
 | Project Service | ASP.NET Core REST API, EF Core | SQL Server: projects, teams, membership | Phase 1 |
 | Task Service | Node.js and TypeScript, GraphQL | MongoDB: tasks | Phase 2 |
 | Activity Service | Go, gRPC | Cassandra: activity history | Phase 3 |
 
 The code follows three rules:
 
 - Each service owns its database. No service reads another service's data directly.
 - The browser only talks to nginx, which serves the Angular app and forwards `/api/*` and `/graphql`. Everything else stays on the private Docker network.
 - Contracts live with their protocol: the OpenAPI document comes from the Project Service, the GraphQL schema lives in the Task Service, and the gRPC contract is `contracts/proto/activity.proto`.
 
 More detail is in [`docs/architecture.md`](docs/architecture.md) and the C4 and sequence diagrams in [`docs/learning_plan_diagrams.pdf`](docs/learning_plan_diagrams.pdf).
 
 ## Getting started
 
 ### Prerequisites
 
 - Docker with Compose v2, with at least 4 GB of memory for Docker. SQL Server alone wants about 2 GB. Later phases add more containers, but Compose profiles let you start only what a lab needs.
 - Only if you run a service outside Docker: the .NET 10 SDK, plus Node.js and Go versions pinned in each service (`.nvmrc`, `go.mod`).
 
 ### Run everything
 
 ```bash
 cd infrastructure
 cp .env.example .env      # local settings and dev-only passwords
 docker compose up -d --build
 docker compose ps         # wait until every service reports healthy
 ```
 
 Then open http://localhost:8080.
 
 Optional parts start with Compose profiles as later phases add them:
 
 ```bash
 docker compose --profile observability up -d   # Phase 4: Grafana, Prometheus, Loki, Tempo
 ```
 
 ### Run the published Project Service image

 After the Project Service CI workflow succeeds for a push to the default branch, the CD workflow publishes `latest` and `sha-<commit-sha>` tags to Docker Hub. Replace `YOUR_DOCKERHUB_USERNAME` below with the Docker Hub username configured in GitHub Actions. If the image is private, run `docker login` first.

 The service needs a reachable SQL Server. Set `YOUR_SQL_SERVER_HOST` to a hostname or IP address that the container can reach, and replace `YOUR_SA_PASSWORD` with the SQL Server password:

 ```bash
 docker pull YOUR_DOCKERHUB_USERNAME/project-service:latest
 docker run --rm --name project-service -p 8081:8080 -e "ConnectionStrings__ProjectDatabase=Server=YOUR_SQL_SERVER_HOST,1433;Database=TaskPlatform;User Id=sa;Password=YOUR_SA_PASSWORD;TrustServerCertificate=True;" YOUR_DOCKERHUB_USERNAME/project-service:latest
 ```

 The API listens on http://localhost:8081. The container applies pending database migrations at startup. To run a specific published commit instead, use its `sha-<commit-sha>` tag in both commands.

 ### Run the published Task Service image

 After the Task Service CI workflow succeeds for a push to the default branch, the CD workflow publishes `latest` and `sha-<commit-sha>` tags to Docker Hub. Replace `YOUR_DOCKERHUB_USERNAME` below with the Docker Hub username configured in GitHub Actions. If the image is private, run `docker login` first.

 The service needs reachable MongoDB and Project Service instances. Replace `YOUR_MONGODB_HOST`, `YOUR_MONGODB_USERNAME`, `YOUR_MONGODB_PASSWORD`, and `YOUR_PROJECT_SERVICE_URL` with values appropriate for your environment:

 ```bash
 docker pull YOUR_DOCKERHUB_USERNAME/task-service:latest
 docker run --rm --name task-service -p 4000:4000 \
   -e "MONGODB_URI=mongodb://YOUR_MONGODB_USERNAME:YOUR_MONGODB_PASSWORD@YOUR_MONGODB_HOST:27017/taskplatform?authSource=admin" \
   -e "PROJECT_SERVICE_URL=YOUR_PROJECT_SERVICE_URL" \
   YOUR_DOCKERHUB_USERNAME/task-service:latest
 ```

 The GraphQL endpoint is available at http://localhost:4000/graphql and the health endpoint at http://localhost:4000/health. To run a specific published commit instead, use its `sha-<commit-sha>` tag in both commands.

 ### Everyday commands
 
 Run these from `infrastructure/`:
 
 ```bash
 docker compose logs -f project-api   # follow one service's logs
 docker compose restart project-api   # restart one service
 docker compose down                  # stop everything, keep the data
 docker compose down -v               # stop everything and delete the databases
 ```
 
 ## Developing a service
 
 Run the service you're changing from your IDE with hot reload, and keep everything else in Compose. The dev override file (`docker-compose.override.yml`) publishes the database ports to `localhost` so a service running on your machine can reach them.
 
 | Part | Run locally | Test |
 |---|---|---|
 | Frontend | `cd frontend/angular-app && npm install && npm start` | `npm test` |
 | Project Service | `cd services/project-service && dotnet watch --project src/ProjectService.Api` | `dotnet test` |
 | Task Service (Phase 2) | `cd services/task-service && npm install && npm run dev` | `npm run typecheck && npm run build` |
 | Activity Service (Phase 3) | `cd services/activity-service && go run ./cmd/activity-service` | `go test ./...` |
 
 - `npm start` serves Angular on http://localhost:4200 and proxies `/api` and `/graphql` to nginx on http://localhost:8080 (see `proxy.conf.json`).
 - In Development, Swagger UI is available at http://localhost:5049/swagger when running the Project Service locally, or http://localhost:8080/swagger with Compose.
 - Integration tests use Testcontainers, so Docker must be running.
 - The Project Service reads its SQL Server connection string from `ConnectionStrings__ProjectDatabase` and applies pending EF Core migrations on startup. To apply migrations manually, run `dotnet tool restore` followed by `dotnet ef database update --project src/ProjectService.Infrastructure --startup-project src/ProjectService.Api` from `services/project-service/`.
 - Requests for manual testing live in `.http` files next to each service.
 
 ## Repository layout
 
 ```
 task-platform/
 ├── frontend/angular-app/              Angular app, nginx.conf, proxy.conf.json
 ├── services/
 │   ├── project-service/               src/  tests/  Dockerfile
 │   ├── task-service/                  src/  tests/  Dockerfile
 │   └── activity-service/              cmd/  internal/  migrations/  Dockerfile
 ├── contracts/
 │   ├── proto/activity.proto           gRPC service and HTTP annotations
 │   ├── buf.yaml
 │   └── buf.gen.yaml                   code generation for Go
 ├── infrastructure/
 │   ├── docker-compose.yml             all services, grouped with profiles
 │   ├── docker-compose.override.yml    dev only: publishes database ports
 │   ├── .env.example                   settings with safe local defaults
 │   ├── k6/                            load-test scripts
 │   └── k8s/                           Kubernetes manifests (Phase 9)
 ├── labs/                              one note per lab, started from _template.md
 ├── docs/
 │   ├── architecture.md                current architecture and diagrams
 │   ├── backend_microservices_learning_plan_v2.pdf
 │   └── learning_plan_diagrams.pdf
 ├── .github/workflows/                 one CI workflow per service
 └── README.md
 ```
 
 ## Roadmap
 
 - [X] **Phase 1, REST foundation:** Project Service, SQL Server, nginx, Docker Compose, CI
 - [ ] **Phase 2, GraphQL and MongoDB:** Task Service
 - [ ] **Phase 3, gRPC, Go and Cassandra:** Activity Service
 - [ ] **Phase 4, Observability:** OpenTelemetry, traces, dashboards
 - [ ] **Phase 5, Scale and protect:** two replicas, rate limiting, Redis caching
 - [ ] **Phase 6, Resilience and messaging:** retries, circuit breaker, RabbitMQ, Outbox
 - [ ] **Phase 7, Security:** Keycloak, OIDC, JWT, roles
 - [ ] **Phase 8, Contracts and delivery:** Pact, `buf breaking`, image scanning, GitHub Container Registry
 - [ ] **Phase 9, Kubernetes basics (optional):** local cluster, probes, rolling updates
 
 ## Labs
 
 Each lab gets one note in `labs/`, named `NN-topic.md` (for example, `labs/01-rest-foundation.md`). Start from `labs/_template.md`, which has six sections: Problem, Built, Experiment, When to use, Trade-off and Decision. The notes double as architecture decision records.
 
 ## Configuration
 
 All settings come from environment variables. `infrastructure/.env.example` lists them with safe local defaults; copy it to `.env`, which git ignores. Proper secret management arrives in Phase 7.