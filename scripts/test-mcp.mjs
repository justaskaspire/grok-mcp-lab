import assert from "node:assert/strict";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

const endpoint = process.env.MCP_URL ?? "https://grok-mcp-lab.justaskaspire.workers.dev/mcp";
const client = new Client({ name: "grok-mcp-lab-ci", version: "1.0.0" });
const transport = new StreamableHTTPClientTransport(new URL(endpoint));

function textOf(result) {
  return (result.content ?? [])
    .filter((item) => item.type === "text")
    .map((item) => item.text)
    .join("\n");
}

try {
  await client.connect(transport);
  console.log("PASS: MCP initialize handshake");

  const { tools } = await client.listTools();
  const expectedTools = [
    "hello_world",
    "get_server_info",
    "calculator",
    "get_current_time",
    "echo_message",
    "test_error"
  ];
  const actualNames = tools.map((tool) => tool.name).sort();
  assert.deepEqual(actualNames, [...expectedTools].sort());
  console.log("PASS: tools/list exposes all six expected tools");

  const greeting = await client.callTool({
    name: "hello_world",
    arguments: { name: "CI" }
  });
  assert.equal(textOf(greeting), "Hello, CI! Your Grok MCP Lab connection works.");
  assert.notEqual(greeting.isError, true);
  console.log("PASS: hello_world tool call");

  const echo = await client.callTool({
    name: "echo_message",
    arguments: { message: "MCP protocol test" }
  });
  assert.equal(textOf(echo), "MCP protocol test");
  assert.notEqual(echo.isError, true);
  console.log("PASS: echo_message tool call");

  const calculator = await client.callTool({
    name: "calculator",
    arguments: { a: 25, b: 4, operation: "multiply" }
  });
  assert.equal(textOf(calculator), "25 multiply 4 = 100");
  assert.notEqual(calculator.isError, true);
  console.log("PASS: calculator tool call");

  const divisionByZero = await client.callTool({
    name: "calculator",
    arguments: { a: 1, b: 0, operation: "divide" }
  });
  assert.equal(divisionByZero.isError, true);
  assert.match(textOf(divisionByZero), /division by zero/i);
  console.log("PASS: calculator returns isError=true for division by zero");

  const intentionalError = await client.callTool({
    name: "test_error",
    arguments: { reason: "CI intentional error check" }
  });
  assert.equal(intentionalError.isError, true);
  assert.equal(textOf(intentionalError), "CI intentional error check");
  console.log("PASS: test_error returns protocol-level isError=true");

  const serverInfo = await client.callTool({
    name: "get_server_info",
    arguments: {}
  });
  assert.match(textOf(serverInfo), /"runtime": "Cloudflare Workers"/);
  console.log("PASS: get_server_info tool call");

  const time = await client.callTool({
    name: "get_current_time",
    arguments: {}
  });
  assert.ok(Number.isFinite(Date.parse(textOf(time))));
  console.log("PASS: get_current_time returns a valid timestamp");

  console.log("\\nALL MCP PROTOCOL TESTS PASSED");
} catch (error) {
  console.error("MCP protocol tests failed:", error);
  process.exitCode = 1;
} finally {
  await client.close().catch(() => {});
}
