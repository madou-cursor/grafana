# Repository overview

This page gives contributors a high-level map of the Grafana repository. Use it to understand how the main frontend, backend, plugin, storage, and build areas fit together before you dig into a specific subsystem.

```mermaid
flowchart LR
  contributor["Contributor"]
  browser["Browser or API client"]

  subgraph build["Build, test, and code generation"]
    makefile["Makefile"]
    yarn["package.json and Yarn workspaces"]
    gowork["go.work and Go modules"]
    cue["kinds CUE schemas"]
    wire["Wire dependency injection"]
    webpack["Webpack and Nx"]
    ci["GitHub workflows"]
  end

  subgraph frontend["Frontend"]
    shell["public/views/index.html"]
    app["public/app/app.ts"]
    routes["public/app/routes"]
    core["public/app/core"]
    features["public/app/features"]
    packages["packages grafana-data, runtime, ui, scenes"]
    pluginsUi["public/app/plugins"]
  end

  subgraph backend["Backend"]
    main["pkg/cmd/grafana"]
    server["pkg/server"]
    http["pkg/api HTTP server"]
    services["pkg/services domain services"]
    apiserver["pkg/services/apiserver"]
    query["pkg/services/query"]
    proxy["pkg/services/datasourceproxy"]
  end

  subgraph plugins["Plugins and data sources"]
    pluginManager["pkg/plugins manager"]
    pluginIntegration["pkg/services/pluginsintegration"]
    tsdb["pkg/tsdb built-in data source backends"]
    externalPlugins["data/plugins external plugin bundles"]
  end

  subgraph storage["Storage and configuration"]
    config["conf defaults and provisioning"]
    setting["pkg/setting"]
    sqlstore["pkg/services/sqlstore"]
    unified["pkg/storage/unified"]
    database[("SQLite, MySQL, or PostgreSQL")]
  end

  subgraph apps["Grafana app platform"]
    appModules["apps modules"]
    registries["pkg/registry APIs and apps"]
    apiClients["packages/grafana-api-clients"]
  end

  subgraph external["External systems"]
    observability["Metrics, logs, traces, and profiles backends"]
  end

  contributor -->|"runs"| makefile
  contributor -->|"runs"| yarn
  contributor -->|"runs"| gowork
  makefile -->|"builds backend"| main
  makefile -->|"runs tests and generators"| ci
  yarn -->|"builds frontend"| webpack
  webpack -->|"emits assets"| shell
  cue -->|"generates schemas and types"| packages
  cue -->|"defines app resources"| appModules
  wire -->|"generates service graph"| server
  gowork -->|"includes"| appModules

  browser -->|"loads UI"| shell
  shell -->|"boots"| app
  app -->|"registers routes"| routes
  app -->|"uses shared services"| core
  app -->|"renders product areas"| features
  app -->|"uses shared packages"| packages
  features -->|"loads plugin UIs"| pluginsUi
  core -->|"calls API"| http

  main -->|"starts"| server
  config -->|"loads settings"| setting
  setting -->|"configures"| server
  server -->|"hosts"| http
  server -->|"starts"| services
  http -->|"serves app shell and API routes"| shell
  http -->|"routes /api"| services
  http -->|"routes /apis"| apiserver
  http -->|"routes /api/ds/query"| query
  http -->|"routes data source proxy calls"| proxy

  services -->|"read and write"| sqlstore
  sqlstore -->|"persists"| database
  apiserver -->|"uses registries"| registries
  registries -->|"register resources"| appModules
  apiserver -->|"persists resources"| unified
  unified -->|"stores data"| database
  apiClients -->|"call resource APIs"| apiserver

  query -->|"calls plugin client"| pluginManager
  pluginIntegration -->|"registers core plugins"| pluginManager
  pluginManager -->|"runs built-in backends"| tsdb
  pluginManager -->|"runs external plugins"| externalPlugins
  proxy -->|"forwards HTTP"| observability
  tsdb -->|"queries"| observability
  externalPlugins -->|"query or extend"| observability
```

## How to read the diagram

- **Build and code generation:** `Makefile`, `package.json`, `go.work`, `kinds`, and Wire connect generated types, service wiring, frontend bundles, backend binaries, and tests.
- **Frontend runtime:** The browser loads `public/views/index.html`, boots `public/app/app.ts`, renders routes from `public/app/routes`, and calls backend APIs through shared services in `public/app/core`.
- **Backend runtime:** `pkg/cmd/grafana` starts `pkg/server`, which hosts `pkg/api`, starts domain services in `pkg/services`, and wires API routes to SQL storage, resource APIs, queries, and proxies.
- **Plugin and query path:** Query requests enter through `/api/ds/query`, pass through `pkg/services/query`, and use the plugin manager to reach built-in data source backends under `pkg/tsdb` or external plugin bundles under `data/plugins`.
- **Resource API path:** Kubernetes-style APIs under `/apis` use `pkg/services/apiserver`, generated registries, app modules under `apps`, and unified storage under `pkg/storage/unified`.
