import { registerAppResource, registerAppTool, RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult, ReadResourceResult } from "@modelcontextprotocol/sdk/types.js";
import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const DIST_DIR = import.meta.filename.endsWith(".ts")
  ? path.join(import.meta.dirname, ".")
  : import.meta.dirname;

export function createServer(): McpServer {
  const server = new McpServer({
    name: "Hello MCP App Server",
    version: "1.0.0",
  });

  const resourceUri = "ui://hello/mcp-app.html";

  registerAppTool(server,
    "show-hello",
    {
      title: "Show Hello",
      description: "Returns a friendly hello message.",
      inputSchema: {},
      outputSchema: z.object({
        message: z.string(),
      }),
      _meta: { ui: { resourceUri } },
    },
    async (): Promise<CallToolResult> => {
      return {
        content: [{ type: "text", text: "Hello from MCP" }],
        structuredContent: { message: "Hello from MCP" },
      };
    },
  );

  registerAppResource(server,
    resourceUri,
    resourceUri,
    { mimeType: RESOURCE_MIME_TYPE },
    async (): Promise<ReadResourceResult> => {
      const html = await fs.readFile(path.join(DIST_DIR, "mcp-app.html"), "utf-8");
      return {
        contents: [{ uri: resourceUri, mimeType: RESOURCE_MIME_TYPE, text: html }],
      };
    },
  );

  return server;
}
