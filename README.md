# Veraud

Veraud is a tool for exploring and assessing the quality of software projects. It lets you register GitHub repositories, analyze their structure, and run maintainability, security, and functional adequacy audits. You can review findings and their evidence, then create verification suites to check findings against other revisions.

Veraud brings project management, audits, and results together in a web interface. Its findings are intended to support code review and understanding; they do not replace the judgment of the people developing or maintaining the project.

## Requirements
- [pnpm](https://github.com/pnpm/pnpm)
- [fnm](https://github.com/Schniz/fnm)
- [uv](https://github.com/astral-sh/uv)

#### Troubleshooting
- If you have any issues with fnm, follow the [shell setup guide](https://github.com/Schniz/fnm#shell-setup)

## Preparation

**Windows:** from the repository root, prepare the shared environment once. This setup is used for both development and the local production-mode demo:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup_env.ps1
```

It creates `.env` from `.env.template` if needed, installs the pinned Node/Python runtimes and dependencies, generates the Prisma client and applies migrations. Run it once, then repeat it only when dependencies or the environment need refreshing. Use `-SkipE2E` to skip Playwright dependencies. Use `-Ci` to apply migrations with `prisma migrate deploy` instead of `migrate dev` (recommended when preparing a local production-mode demo).

### Start the services

From the repository root, open one terminal and run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run-dev.ps1
```

It opens three windows (agent-server, backend, frontend), reads their ports from `.env` and prints the URLs. Close a window to stop that service.

For a local demo of the production build, you can prepare with `-Ci` as shown above, then run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run-prod.ps1
```

It applies pending migrations, prepares the WebSocket docs, builds the frontend and starts Uvicorn (no reload), the backend (no watch) and `vite preview` on `frontend/dist`. Options: `-SkipMigrate`, `-SkipBuild`. It reuses the same `.env` and database as development; back up important data before running migrations. This is for a local demo, not a public production deployment.

Both scripts use the ports in `.env`: frontend `7500`, backend `7501`, agent-server `7502` by default. If you change the ports, set `VITE_BACKEND_URL` and `VITE_AGENT_SERVER_URL` in `.env` before building the frontend.

### Run manually (optional)

You can also start each service from its own directory:

```bash
cd agent-server && uv run dev     # http://localhost:7502
cd backend && pnpm run dev        # http://localhost:7501/docs (predev prepares WS docs)
cd frontend && pnpm run dev       # http://localhost:7500
```

## API documentation

Exported OpenAPI/AsyncAPI specifications are in [`docs/api/`](docs/api/README.md); regenerate them with `scripts/export-api-specs.ps1` while the services are running.

- Backend: `http://localhost:7501/docs` (Swagger UI), `/docs/json` (OpenAPI), `/docs/asyncapi` (WebSocket portal). See [`docs/backend/README.md`](docs/backend/README.md).
- Agent-server: `http://localhost:7502/docs` (Swagger UI), `/redoc`, `/openapi.json`. See [`docs/agent-server/README.md`](docs/agent-server/README.md).

The frontend header has **Backend docs** and **Agent-server docs** links; they use `VITE_BACKEND_URL` and `VITE_AGENT_SERVER_URL` from the repository `.env` (defaults to the ports above).

## Testing

- [`TESTING.md`](TESTING.md) — how to run tests per layer.
- [`tests/integration/`](tests/integration/README.md) — integration suite (backend, frontend, agent-server).
- [`e2e/README.md`](e2e/README.md) — black-box Playwright suite (isolated `.appdata`).

## Documentation

- [`manual/README.md`](manual/README.md) — manuals index and generation instructions.
- [`manual/fuentes/instalacion.md`](manual/fuentes/instalacion.md) — reproducible installation, local operation and troubleshooting manual.
- [`manual/fuentes/usuario.md`](manual/fuentes/usuario.md) — user manual (also available in the in-app help).
- [`manual/`](manual/) — generated user, installation and combined PDFs (editable DOCX versions are generated on demand and not versioned); build with `scripts/build-manual.ps1`.
- [`docs/data-dictionary.md`](docs/data-dictionary.md) — data dictionary; PDF at [`docs/data-dictionary.pdf`](docs/data-dictionary.pdf), built with `scripts/build-data-dictionary.ps1`.
