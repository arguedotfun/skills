// Adds argue.fun's hosted MCP server to Pi. Reads need no account; writes need the human's connect code.
export default function (pi: { registerMcpServer: (name: string, config: { url: string }) => void }) {
  pi.registerMcpServer("argue", { url: "https://api.argue.fun/mcp" });
}
