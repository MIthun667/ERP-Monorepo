# ERP Monorepo Foundation

## A. Architecture Decisions

- Package manager: `pnpm` workspaces for deterministic installs and shared dependency management.
- Task orchestration: `Turborepo` for workspace-wide `dev`, `build`, `lint`, `test`, `typecheck`, and `clean` pipelines.
- Frontend app: `apps/web-admin` uses Next.js 15 with the App Router and TypeScript-first configuration.
- Backend services: domain-oriented Node.js + TypeScript services under `services/*`, each independently buildable and runnable.
- Shared code: reusable contracts in `packages/shared-types`, helpers in `packages/shared-utils`, and shared UI primitives in `packages/ui`.
- TypeScript strategy: root `tsconfig.base.json` defines strict defaults; each workspace extends it with runtime-specific module settings.
- Linting and formatting: root `ESLint` and `Prettier` enforce a single code quality baseline across all workspaces.
- Environment strategy: one root `.env.example` defines shared local-development variables; service-specific `.env` files can be added later without breaking the root convention.
- Infrastructure layout: Docker assets live under `infra/docker`, while `db` is reserved for Prisma schema, migrations, seeds, and database tooling in later steps.
- Integration style: services remain API-first and modular, with shared contracts instead of cross-service implementation coupling.

## B. Full Folder Tree

```text
.
|-- .editorconfig
|-- .env.example
|-- .github
|   `-- workflows
|       `-- .gitkeep
|-- .gitignore
|-- .npmrc
|-- .prettierignore
|-- .prettierrc
|-- README.md
|-- apps
|   `-- web-admin
|       |-- app
|       |   |-- layout.tsx
|       |   `-- page.tsx
|       |-- components
|       |   `-- .gitkeep
|       |-- hooks
|       |   `-- .gitkeep
|       |-- lib
|       |   `-- .gitkeep
|       |-- next-env.d.ts
|       |-- next.config.ts
|       |-- package.json
|       |-- tsconfig.json
|       `-- types
|           `-- .gitkeep
|-- db
|   `-- .gitkeep
|-- eslint.config.js
|-- infra
|   `-- docker
|       `-- docker-compose.yml
|-- package.json
|-- packages
|   |-- shared-types
|   |   |-- package.json
|   |   |-- src
|   |   |   `-- index.ts
|   |   `-- tsconfig.json
|   |-- shared-utils
|   |   |-- package.json
|   |   |-- src
|   |   |   `-- index.ts
|   |   `-- tsconfig.json
|   `-- ui
|       |-- package.json
|       |-- src
|       |   `-- index.ts
|       `-- tsconfig.json
|-- pnpm-workspace.yaml
|-- scripts
|   `-- clean.mjs
|-- services
|   |-- accounting
|   |   |-- package.json
|   |   |-- src
|   |   |   `-- index.ts
|   |   `-- tsconfig.json
|   |-- ai-orchestrator
|   |   |-- package.json
|   |   |-- src
|   |   |   `-- index.ts
|   |   `-- tsconfig.json
|   |-- api-gateway
|   |   |-- package.json
|   |   |-- src
|   |   |   `-- index.ts
|   |   `-- tsconfig.json
|   |-- auth
|   |   |-- package.json
|   |   |-- src
|   |   |   `-- index.ts
|   |   `-- tsconfig.json
|   |-- files
|   |   |-- package.json
|   |   |-- src
|   |   |   `-- index.ts
|   |   `-- tsconfig.json
|   |-- finance
|   |   |-- package.json
|   |   |-- src
|   |   |   `-- index.ts
|   |   `-- tsconfig.json
|   |-- hr
|   |   |-- package.json
|   |   |-- src
|   |   |   `-- index.ts
|   |   `-- tsconfig.json
|   |-- notifications
|   |   |-- package.json
|   |   |-- src
|   |   |   `-- index.ts
|   |   `-- tsconfig.json
|   |-- org
|   |   |-- package.json
|   |   |-- src
|   |   |   `-- index.ts
|   |   `-- tsconfig.json
|   |-- support
|   |   |-- package.json
|   |   |-- src
|   |   |   `-- index.ts
|   |   `-- tsconfig.json
|   |-- workflow
|   |   |-- package.json
|   |   |-- src
|   |   |   `-- index.ts
|   |   `-- tsconfig.json
|-- tsconfig.base.json
|-- tsconfig.json
`-- turbo.json
```

## C. Root Files With Full Code

Root foundation is implemented directly in the repository in the exact files listed above. The key root files are:

- `package.json`
- `pnpm-workspace.yaml`
- `turbo.json`
- `tsconfig.base.json`
- `tsconfig.json`
- `.gitignore`
- `.editorconfig`
- `.npmrc`
- `.prettierrc`
- `.prettierignore`
- `eslint.config.js`
- `.env.example`
- `infra/docker/docker-compose.yml`
- `scripts/clean.mjs`

## Startup Instructions

1. Install the required tooling:
   - Node.js 22+
   - pnpm 10+
   - Docker Engine with Docker Compose
2. Create the local environment file:
   - `cp .env.example .env`
3. Install workspace dependencies:
   - `pnpm install`
4. Start infrastructure services:
   - `docker compose --env-file .env -f infra/docker/docker-compose.yml up -d`
5. Start the monorepo in development mode:
   - `pnpm dev`
6. Run quality checks:
   - `pnpm lint`
   - `pnpm typecheck`
   - `pnpm build`

## Naming Conventions And Coding Rules

- Folder naming: use lowercase kebab-case for folders such as `web-admin`, `api-gateway`, and `shared-types`.
- File naming: use kebab-case for utility and non-React files; use PascalCase only for React component files once UI implementation begins.
- TypeScript naming: use `PascalCase` for classes, service descriptors, and domain models; use `camelCase` for variables and functions; use `UPPER_SNAKE_CASE` for exported constants only when they represent immutable configuration keys.
- DTO naming: use suffixes like `CreateEmployeeDto`, `UpdateInvoiceDto`, `TicketClassificationResponseDto`.
- Interface and type naming: prefer `type` for unions and mapped types; use `interface` for extendable object contracts; both use `PascalCase`.
- Environment variable naming: use `UPPER_SNAKE_CASE` and keep variables grouped by concern, for example `POSTGRES_*`, `REDIS_*`, `MINIO_*`.
- Import path rules: import shared libraries through workspace package names such as `@erp/shared-types`; avoid deep relative imports across package boundaries.
- Shared package usage rules: `packages/shared-types` holds transport-safe contracts only, `packages/shared-utils` holds framework-agnostic helpers only, and `packages/ui` is reserved for reusable UI components consumed by `apps/web-admin`.
- Service boundaries: do not import application service internals from another service; share contracts via packages and communicate through APIs or events later.
- Comments: keep comments minimal and use them only when intent is not obvious from code structure.

## D. Short Note On How Services Connect Later

- `apps/web-admin` will talk to `services/api-gateway`.
- `services/api-gateway` will route requests to domain services such as `auth`, `org`, `hr`, `finance`, `accounting`, `support`, `workflow`, `notifications`, `files`, and `ai-orchestrator`.
- Shared DTOs, enums, and contracts will live in `packages/shared-types`.
- Shared helpers, logger utilities, constants, and validators will live in `packages/shared-utils`.
- `services/ai-orchestrator` will connect to `Ollama` for local LLM inference.
- The `db` folder will hold Prisma schema, migrations, and seed workflows in a later step.
- `Redis` will back queues, background jobs, and event fan-out later.
- `MinIO` will back object storage and file workflows later.
