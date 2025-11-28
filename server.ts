import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { buildGraph } from "./src/graph/langgraph.ts";
import { clients } from "./src/graph/mcpClients.ts";

dotenv.config(); // Load environment variables from .env file

// Read port from environment or fallback to 3000
const PORT = process.env.SERVER_PORT || 3000;

// Initialize Express app
const app = express();

// Enable CORS for cross-origin requests
app.use(cors());

// Allow JSON request body parsing
app.use(express.json());

// Cache variable to store MCP SharePoint tools
// This ensures tools are initialized only once and reused across the application
let SharePointTools: any = null;

/**
 * Initializes MCP SharePoint tools only once during application startup.
 * This avoids repeated initialization on every API call,
 */
export const initMCPTools = async () => {
  if (!SharePointTools) {
    console.log("Initializing MCP SharePoint tools...");

    // Fetch and cache all SharePoint MCP tools
    SharePointTools = await clients.getTools("sharepoint");

    console.log("MCP Tools Initialized ✅");
  }

  return SharePointTools;
};

/**
 * Returns the already initialized MCP tools.
 * Throws an error if tools are requested before initialization.
 */
export const getMCPTools = () => {
  if (!SharePointTools) {
    throw new Error(
      "MCP tools not initialized. Call initMCPTools() before accessing tools."
    );
  }

  return SharePointTools;
};

/**
 * API Endpoint: /ask
 * Accepts a user question, sends it to LangGraph agent,
 * and returns the processed result.
 */
app.post("/ask", async (req, res) => {
  const { question } = req.body;

  try {
    // Retrieve initialized tools (will NOT re-initialize)
    const tools = getMCPTools();

    // Execute LangGraph with cached tools
    const result = await buildGraph(question, tools);

    res.json(result);
  } catch (err) {
    console.error("Error in /ask API:", err);
    res.status(500).json({ error: "Something failed" });
  }
});

/**
 * Application bootstrap function.
 * Initializes MCP tools once and starts the Express server.
 */
const startServer = async () => {
  try {
    // Initialize MCP tools before accepting any requests
    await initMCPTools();

    // Start the Express server
    app.listen(PORT, () => {
      console.log(`LangGraph server ready on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to initialize MCP tools:", error);
    process.exit(1); // Exit in case of fatal initialization error
  }
};

// Start the server
startServer();
