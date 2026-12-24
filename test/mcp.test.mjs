// Starts the real server and talks to it with the official client. No internet needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

test('the MCP server offers check_token and refuses a bad address', async () => {
  const client = new Client({ name: 'oddeye-test', version: '1.0.0' });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [fileURLToPath(new URL('../mcp/server.mjs', import.meta.url))] }));
  try {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name), ['check_token']);
    const reply = await client.callTool({ name: 'check_token', arguments: { chain: 'base', address: '0x12' } });
    assert.equal(reply.isError, true);
  } finally {
    await client.close();
  }
});
