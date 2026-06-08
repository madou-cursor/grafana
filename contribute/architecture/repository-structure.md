# Repository structure

This guide shows how the Grafana repository is organized and how the main subsystems fit together. Use it as a starting point before you dive into a specific area of the codebase.

## Repository diagram

The following diagram shows the main directories and the relationships that matter most during development.

```mermaid
flowchart TB
  subgraph Tooling["Build and code generation"]
    MK["Makefile / go.mod / go.work"]
    JS["package.json / Nx / Webpack"]
    CUE["kinds/ and apps/*/kinds/"]
    SCR["scripts/"]
  end

  subgraph Backend["Go backend"]
    CMD["pkg/cmd/grafana"]
    SRV["pkg/server"]
    API["pkg/api"]
    SVC["pkg/services/*"]
    TSDB["pkg/tsdb/*"]
    PLG["pkg/plugins"]
    REG["pkg/registry/*"]
    INF["pkg/infra and pkg/setting"]
    CONF["conf/"]
  end

  subgraph Frontend["Frontend"]
    APP["public/app/core + features"]
    FEPLG["public/app/plugins/*/*"]
    BUILD["public/build"]
  end

  subgraph Shared["Shared packages"]
    PKG["packages/*"]
  end

  subgraph Apps["App platform"]
    APPS["apps/*"]
  end

  subgraph Tests["Tests and development"]
    JEST["Jest"]
    GOTEST["go test"]
    PW["e2e-playwright"]
    DEV["devenv/"]
  end

  CUE --> APPS
  JS --> BUILD
  APP --> JS
  FEPLG --> JS
  SCR --> JS
  SCR --> MK

  MK --> CMD
  CONF --> INF
  CMD --> SRV
  SRV --> API
  SRV --> SVC
  SVC --> TSDB
  SVC --> PLG
  SVC --> INF
  REG --> SVC
  APPS --> REG

  PKG --> APP
  PKG --> FEPLG
  CMD --> BUILD
  APP --> API
  FEPLG --> API

  APP --> JEST
  FEPLG --> JEST
  SVC --> GOTEST
  API --> GOTEST
  CMD --> PW
  BUILD --> PW
  DEV -.-> CMD
```

## How to read the repo

Start with these top-level areas when you orient yourself in the repository:

- **`pkg/`:** Contains the Go backend, including HTTP APIs, domain services, server startup, plugin loading, configuration, and query backends.
- **`public/app/`:** Contains the main React application, including shared frontend infrastructure in `core/` and product code in `features/`.
- **`public/app/plugins/`:** Contains built-in frontend plugins such as panel and data source plugins.
- **`packages/`:** Contains shared TypeScript packages such as `@grafana/data`, `@grafana/runtime`, `@grafana/ui`, and `@grafana/scenes`.
- **`apps/`:** Contains App SDK-based modules that define resource-oriented APIs and related generated code.
- **`kinds/`:** Contains CUE schemas that drive part of the generated Go and TypeScript surface area.
- **`conf/`:** Contains default configuration and example provisioning files used by the backend.
- **`scripts/`:** Contains build, code generation, and CI helper scripts.
- **`devenv/`:** Contains local development environment helpers and optional backing services.
- **`e2e-playwright/`:** Contains end-to-end tests and test plugins.

## Key relationships

These relationships explain most of the day-to-day navigation paths in the repo:

- The Go server starts in `pkg/cmd/grafana`, wires services in `pkg/server`, and exposes HTTP endpoints through `pkg/api`.
- Domain logic lives primarily in `pkg/services/*`, with supporting integrations in `pkg/tsdb/*`, `pkg/plugins`, and `pkg/infra`.
- The frontend in `public/app` depends on the shared packages in `packages/*`.
- Built-in plugins in `public/app/plugins/*/*` are separate frontend workspaces but still share the same runtime and package layer.
- The backend serves the compiled frontend assets from `public/build`.
- App SDK-based modules in `apps/*` and schemas in `kinds/` feed into the backend registry and API surface.

## Suggested reading path

If you're new to the repository, a good order is:

1. Read `contribute/architecture/README.md`.
2. Read `contribute/backend/README.md`.
3. Scan `public/app/`, `packages/`, and `pkg/` side by side.
4. Refer to `contribute/architecture/frontend-data-requests.md` for frontend-to-backend request flow.
5. Refer to `contribute/architecture/k8s-inspired-backend-arch.md` for the newer resource-oriented backend direction.
