import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

const textResult = (text: string) => ({
  content: [{ type: "text" as const, text }]
});

function createServer() {
  const server = new McpServer({
    name: "grok-mcp-lab",
    version: "0.1.0"
  });

  server.registerTool(
    "hello_world",
    {
      description: "A basic connection test. Returns a greeting.",
      inputSchema: z.object({ name: z.string().default("Grok") })
    },
    async ({ name }) =>
      textResult(`Hello, ${name}! Your Grok MCP Lab connection works.`)
  );

  server.registerTool(
    "get_server_info",
    {
      description: "Returns basic information about this MCP test server.",
      inputSchema: z.object({})
    },
    async () =>
      textResult(JSON.stringify({
        name: "grok-mcp-lab",
        version: "0.1.0",
        runtime: "Cloudflare Workers",
        transport: "Streamable HTTP",
        purpose: "Testing Grok custom MCP connectors"
      }, null, 2))
  );

  server.registerTool(
    "calculator",
    {
      description: "Performs a basic arithmetic operation on two numbers.",
      inputSchema: z.object({
        a: z.number(),
        b: z.number(),
        operation: z.enum(["add", "subtract", "multiply", "divide"])
      })
    },
    async ({ a, b, operation }) => {
      if (operation === "divide" && b === 0) {
        return {
          ...textResult("Error: division by zero is not allowed."),
          isError: true
        };
      }
      const result = operation === "add" ? a + b
        : operation === "subtract" ? a - b
        : operation === "multiply" ? a * b
        : a / b;
      return textResult(`${a} ${operation} ${b} = ${result}`);
    }
  );

  server.registerTool(
    "get_current_time",
    {
      description: "Returns the current UTC time from the server runtime.",
      inputSchema: z.object({})
    },
    async () => textResult(new Date().toISOString())
  );

  server.registerTool(
    "echo_message",
    {
      description: "Echoes a message exactly as received. Useful for testing arguments.",
      inputSchema: z.object({ message: z.string() })
    },
    async ({ message }) => textResult(message)
  );

  server.registerTool(
    "test_error",
    {
      description: "Intentionally returns an MCP tool error to test client error handling.",
      inputSchema: z.object({
        reason: z.string().default("Intentional test error")
      })
    },
    async ({ reason }) => ({
      ...textResult(reason),
      isError: true
    })
  );

  return server;
}

const mcpHandler = createMcpHandler(createServer);

export default {
  async fetch(request: Request, env: any, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({
        ok: true,
        name: "grok-mcp-lab",
        version: "0.1.0"
      });
    }

    if (url.pathname !== "/mcp") {
      return new Response("Not found. MCP endpoint: /mcp", { status: 404 });
    }

    return mcpHandler(request, env, ctx);
  }
};
