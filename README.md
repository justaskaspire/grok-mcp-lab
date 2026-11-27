# Grok MCP Lab

A small experimental remote MCP server for testing custom connectors in Grok.

## What it exposes

| Tool | Purpose |
| --- | --- |
| `hello_world` | Basic connection test |
| `get_server_info` | Server metadata |
| `calculator` | Add, subtract, multiply, divide |
| `get_current_time` | Current UTC time |
| `echo_message` | Argument/parameter test |
| `test_error` | Intentional tool error for error-handling tests |

## Architecture

- Cloudflare Workers
- MCP SDK v2 via Cloudflare Agents `createMcpHandler`
- Streamable HTTP transport
- MCP endpoint: `/mcp`
- Health endpoint: `/health`

This initial lab has no authentication and exposes only harmless test tools. Anyone who knows the deployed URL can call them. Do not add secrets or private data to this server.

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run typecheck
npm run dev
```

Use an MCP client/Inspector with `http://localhost:8787/mcp` (Wrangler may show a different port).

Health check: `http://localhost:8787/health`

## Deploy

1. Sign in to Cloudflare with Wrangler: `npx wrangler login`
2. Deploy: `npm run deploy`
3. Copy the deployed Worker URL and append `/mcp`.
4. Add that URL in Grok → Connectors → New Connector → Custom.

Deployment is intentionally not performed by this repository setup. Review and test locally first.

## Test checklist

- [ ] Health endpoint returns `ok: true`
- [ ] MCP connection succeeds
- [ ] Client discovers all six tools
- [ ] `hello_world` returns the supplied name
- [ ] `calculator` handles each operation
- [ ] Division by zero returns a tool error
- [ ] `echo_message` preserves the input
- [ ] `test_error` is reported as an error
- [ ] Multiple tool calls work in one conversation

## Notes

- This is a learning/test project, not a production service.
- The public repository contains no API keys or credentials.
- Cloudflare's current remote MCP guidance uses Streamable HTTP and `createMcpHandler`.
