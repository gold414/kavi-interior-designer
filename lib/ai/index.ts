import { ChatMessage, LLMProvider, StreamChunk, ToolCall } from "./types";
import { AnthropicProvider } from "./providers/anthropic-provider";
import { MockProvider } from "./providers/mock-provider";
import { AI_TOOLS, executeTool } from "./tools";
import { isKillSwitchActive, recordTokenUsage } from "./rate-limit";

/**
 * Factory for obtaining the active LLM Provider
 */
export function getLLMProvider(): LLMProvider {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (apiKey && apiKey.trim() !== "" && !apiKey.includes("dummy")) {
    return new AnthropicProvider(apiKey);
  }

  return new MockProvider();
}

export interface AssistantTurnOptions {
  sessionId?: string;
  provider?: LLMProvider;
}

/**
 * Orchestrates a complete assistant conversation turn including automatic tool execution loop.
 * Yields streaming chunks for both text and tool states.
 */
export async function* runAssistantTurn(
  messages: ChatMessage[],
  options: AssistantTurnOptions = {}
): AsyncIterable<StreamChunk> {
  const killSwitch = isKillSwitchActive();
  if (killSwitch.active) {
    yield {
      text:
        killSwitch.reason ||
        "The AI assistant is temporarily unavailable. Please call us directly.",
      finishReason: "stop",
    };
    return;
  }

  const provider = options.provider || getLLMProvider();
  const sessionId = options.sessionId || "default_session";
  const conversation = [...messages];

  let currentLoop = 0;
  const MAX_TOOL_LOOPS = 4;
  let estimatedTokensUsed = 0;

  while (currentLoop < MAX_TOOL_LOOPS) {
    currentLoop++;
    let hasToolCall = false;
    let pendingToolCall: ToolCall | null = null;
    let assistantText = "";

    const stream = provider.chatStream(conversation, AI_TOOLS);

    for await (const chunk of stream) {
      if (chunk.text) {
        assistantText += chunk.text;
        estimatedTokensUsed += Math.ceil(chunk.text.length / 4);
        yield chunk;
      }

      if (chunk.toolCall) {
        hasToolCall = true;
        pendingToolCall = chunk.toolCall;
        yield chunk;
      }

      if (chunk.finishReason && !hasToolCall) {
        yield chunk;
      }
    }

    if (!hasToolCall || !pendingToolCall) {
      // Normal completion without further tool execution
      break;
    }

    // Record tool call message in history
    conversation.push({
      role: "assistant",
      content: assistantText,
      toolCalls: [pendingToolCall],
    });

    // Execute the tool
    let toolResultContent = "";
    try {
      const result = await executeTool(pendingToolCall.name, pendingToolCall.arguments);
      toolResultContent = JSON.stringify(result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Tool execution failed";
      toolResultContent = JSON.stringify({ error: message });
    }

    // Append tool result into conversation history for the next model turn
    conversation.push({
      role: "tool",
      name: pendingToolCall.name,
      toolCallId: pendingToolCall.id,
      content: toolResultContent,
    });
  }

  recordTokenUsage(sessionId, estimatedTokensUsed + 150); // plus prompt overhead
}
