# MCP Connection

Last updated: 2026-11-30

## 1. Current status

FreelancersBix does **not** currently implement or use MCP.

No first-party MCP configuration or code was found in:

- `app/**`
- `components/**`
- `lib/**`
- `scripts/**`
- `docs/**`
- `data/**`
- `db/**`
- `public/**`
- root config/docs files

Specifically absent:

- `.mcp.json`
- `mcp.json`
- `.cursor/**`
- `.vscode/**`
- MCP dependencies in `package.json`
- MCP server definitions
- `MCP`, `mcp`, or `Model Context Protocol` references in first-party source/docs/config

Incidental matches inside `.next/**` and `node_modules/**` are generated artifacts or dependency content and are not project MCP usage.

## 2. What MCP would mean here

The Model Context Protocol (MCP) lets an AI client connect to external tools and resources through MCP servers. It is not required for the website to run.

For this project, possible future MCP use cases are:

| Use case                        | Benefit                                              | Risk                                     |
| ------------------------------- | ---------------------------------------------------- | ---------------------------------------- |
| Read-only PostgreSQL connection | Let an agent inspect records/schema during debugging | Must avoid production writes and secrets |
| App documentation resource      | Expose route/API docs to coding agents               | Needs maintenance to stay accurate       |
| Local dev server logs           | Let an agent inspect recent logs                     | May contain IP/email/session metadata    |
| Issue/report integration        | Link QA findings to external task tools              | Requires credentials and scope control   |

None of these are implemented today.

## 3. Connection model

```mermaid
flowchart LR
  Agent[AI client / agent] -->|MCP client| Config[MCP configuration]
  Config --> Server1[(Local MCP server A)]
  Config --> Server2[(Local MCP server B)]
  Server1 --> Repo[FreelancersBix repo]
  Server2 --> DB[(Optional read-only DB)]
```

The website runtime does not depend on this path. MCP would be a developer/agent tooling layer only.

## 4. Generic configuration pattern

Exact configuration filenames differ by AI client. A common pattern is a JSON object containing an `mcpServers` map:

```json
{
  "mcpServers": {
    "example-server": {
      "command": "npx",
      "args": ["-y", "some-mcp-server-package"],
      "env": {
        "EXAMPLE_TOKEN": "do-not-commit-real-secrets"
      }
    }
  }
}
```

Use your client’s documented MCP configuration location. Do not assume this project already reads the file.

## 5. Illustrative read-only PostgreSQL MCP server

This example is for planning only. Verify the package name, version, and options against current MCP server documentation before use.

```json
{
  "mcpServers": {
    "freelancersbix-db-readonly": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-postgres",
        "postgresql://READONLY_USER:PASSWORD@HOST:5432/freelancersbix"
      ]
    }
  }
}
```

Recommended guardrails:

1. Create a dedicated read-only database role.
2. Grant `SELECT` only on tables the agent needs.
3. Do not use the production superuser or app migration credentials.
4. Do not commit the config containing credentials; use environment-variable substitution if the client supports it.
5. Avoid exposing `admins`, password hashes, or session hashes unless explicitly required.

## 6. Suggested repo-local config if MCP is added

If this repository later adopts MCP, add:

```text
.mcp.json              MCP server definitions or template
docs/mcp-setup.md      Client-specific setup instructions
```

Also update:

- `INTEGRATIONS.md` — mark MCP as implemented/optional.
- `SETUP.md` — add setup steps.
- `AGENTS.md` — describe agent tooling rules.
- `Readme.md` — documentation index and note.
- `.gitignore` — ignore local secret-bearing overrides.

## 7. Verification checklist for a future MCP setup

- The MCP server starts with the configured command.
- The agent can list tools/resources from the server.
- Database access is read-only and scoped.
- No secret values appear in committed files.
- The agent cannot mutate production data through the connection.
- Logs are reviewed for sensitive data exposure.
- The setup is documented for the team’s AI clients.

## 8. Related documents

- `INTEGRATIONS.md` — current integration inventory.
- `SETUP.md` — environment and database setup.
- `AGENTS.md` — repository conventions for agents.
- `DEBUGGING.md` — debugging without MCP.
