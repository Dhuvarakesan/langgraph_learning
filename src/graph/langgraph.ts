import { StateGraph, START, END } from "@langchain/langgraph";
import { MessagesAnnotation } from "@langchain/langgraph";
import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { clients } from "./mcpClients.ts";

/**
 * Builds and executes a LangGraph using a SharePoint MCP agent.
 *
 * This function dynamically fetches SharePoint tools,
 * wires them into a LangChain agent, and runs them through a LangGraph.
 *
 * @param query - User input query to be processed by the agent
 * @param SharePointTools - Array of SharePoint MCP tools to be used by the agent
 * @returns Final LLM response after graph execution
 */
export const buildGraph = async (query: string, SharePointTools:any) => {

  
  // Initialize the OpenAI chat model
  // model: gpt-4.1-mini -> lightweight, faster model
  // temperature: 0.7 
  // maxTokens: 4096 -> limit output length
  const llm = new ChatOpenAI({
    model: "gpt-4.1-mini",
    temperature: 0.7,
    maxTokens: 4096,
  });

  /**
   * Create a LangChain agent that can:
   * - Use the LLM
   * - Call SharePoint MCP tools when required
   * - Reason over user queries
   */
  const agent = createAgent({
    model: llm,
    tools: SharePointTools,
  });

  /**
   * Create a LangGraph:
   * This defines a simple execution flow:
   * START → agent → END
   *
   * MessagesAnnotation:
   * - Stores and passes conversation messages between nodes
   */
  const graph = new StateGraph(MessagesAnnotation)

    // Define an agent node
    .addNode("agent", async (state) => {

      /**
       * state.messages contains all messages so far
       * We pass them into the agent for processing
       */
      const result = await agent.invoke({
        messages: state.messages,
      });

      /**
       * Return updated messages so LangGraph can carry them forward
       * to the next node
       */
      return { messages: result.messages };
    })

    // Flow control: START → agent → END
    .addEdge(START, "agent")
    .addEdge("agent", END)

    // Compile into an executable graph
    .compile();

  /**
   * Execute the graph by injecting the initial user message.
   * This triggers the agent node, tool calls, and LLM reasoning.
   */
  const result = await graph.invoke({
    messages: [
      {
        role: "user",
        content: query,
      },
    ],
  });

  // Return the final result back to the caller
  return result;
};
