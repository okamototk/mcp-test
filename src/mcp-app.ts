import {
  App,
  applyDocumentTheme,
  applyHostFonts,
  applyHostStyleVariables,
  type McpUiHostContext,
} from "@modelcontextprotocol/ext-apps";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import "./global.css";
import "./mcp-app.css";

const messageEl = document.getElementById("message") as HTMLDivElement;
const subtitleEl = document.querySelector(".subtitle") as HTMLParagraphElement;
const refreshBtn = document.getElementById("refresh") as HTMLButtonElement;
const mainEl = document.querySelector(".main") as HTMLElement;

function extractMessage(result: CallToolResult): string {
  const { message } = (result.structuredContent as { message?: string }) ?? {};
  if (message) return message;
  const first = result.content?.[0];
  return first?.type === "text" ? first.text : "Hello";
}

function applyHostContext(ctx: McpUiHostContext) {
  if (ctx.theme) applyDocumentTheme(ctx.theme);
  if (ctx.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
  if (ctx.styles?.css?.fonts) applyHostFonts(ctx.styles.css.fonts);
  if (ctx.safeAreaInsets) {
    const { top, right, bottom, left } = ctx.safeAreaInsets;
    mainEl.style.padding = `${top}px ${right}px ${bottom}px ${left}px`;
  }
}

const app = new App({ name: "Hello MCP App", version: "1.0.0" });

app.onteardown = async () => ({ });

app.ontoolresult = (result) => {
  messageEl.textContent = extractMessage(result);
  subtitleEl.textContent = "Hello received from the tool.";
};

app.onerror = console.error;
app.onhostcontextchanged = applyHostContext;

refreshBtn.addEventListener("click", async () => {
  subtitleEl.textContent = "Asking the server...";
  try {
    const result = await app.callServerTool({ name: "show-hello", arguments: {} });
    messageEl.textContent = extractMessage(result);
    subtitleEl.textContent = "Hello received from the tool.";
  } catch (error) {
    console.error(error);
    subtitleEl.textContent = "Failed to reach the server.";
  }
});

app.connect().then(() => {
  const ctx = app.getHostContext();
  if (ctx) applyHostContext(ctx);
});
