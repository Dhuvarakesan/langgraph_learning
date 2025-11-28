// // MCP clients
// import { createMCPClient } from "@modelcontextprotocol/sdk";

// export async function loadMCPClients() {
//   const simpleMcp = await createMCPClient({
//     url: "ws://localhost:3001"
//   });

//   const sharepointMcp = await createMCPClient({
//     url: "ws://localhost:3002"
//   });

//   return {
//     simple: simpleMcp.tools,
//     sharepoint: sharepointMcp.tools
//   };
// }

import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import dotenv from "dotenv";

dotenv.config();

/**
 * Configuration for connecting to the SharePoint MCP server using stdio.
 * This will spawn a Node.js process and communicate over stdin/stdout.
 */
const stdioConn = {
  transport: "stdio" as const,
  type: "stdio" as const,

  // Node command to start the MCP server
  command: "node",

  // Path to your built SharePoint MCP server
  args: [
    "C:\\Users\\dmani\\OneDrive - Expleo France\\Documents\\Learning\\sharepoint-mcp-server\\build\\index.js"
  ],

  // Environment variables passed to the MCP server
  env: {
    SHAREPOINT_URL: process.env.SHAREPOINT_URL!,
    TENANT_ID: process.env.TENANT_ID!,
    CLIENT_ID: process.env.CLIENT_ID!,
    CLIENT_SECRET: process.env.CLIENT_SECRET!,
  },
};

/**
 * MultiServerMCPClient allows managing multiple MCP servers
 * under one unified interface.
 */
export const clients = new MultiServerMCPClient({
  sharepoint: stdioConn
});
