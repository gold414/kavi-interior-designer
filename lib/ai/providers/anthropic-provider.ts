import { ChatMessage, LLMProvider, StreamChunk, ToolCall, ToolDefinition } from "../types";
import { QUANTA_SYSTEM_PROMPT } from "../prompts/system-prompt";

interface AnthropicContentBlock {
  type: "text" | "tool_use" | "tool_result";
  text?: string;
  id?: string;
  name?: string;
  input?: Record<string, unknown>;
  tool_use_id?: string;
  content?: string;
}

interface AnthropicMessagePayload {
  role: "user" | "assistant";
  content: string | AnthropicContentBlock[];
}

export class AnthropicProvider implements LLMProvider {
  name = "Anthropic Claude";
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = "claude-3-5-sonnet-20241022") {
    this.apiKey = apiKey;
    this.model = model;
  }

  async *chatStream(messages: ChatMessage[], tools?: ToolDefinition[]): AsyncIterable<StreamChunk> {
    const formattedMessages = this.formatMessages(messages);
    const formattedTools = tools?.map((t) => ({
      name: t.name,
      description: t.description,
      input_schema: t.parameters,
    }));

    const payload = {
      model: this.model,
      max_tokens: 1024,
      system: QUANTA_SYSTEM_PROMPT,
      messages: formattedMessages,
      tools: formattedTools && formattedTools.length > 0 ? formattedTools : undefined,
      stream: true,
    };

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Anthropic API error (${response.status}): ${errorText}`);
    }

    if (!response.body) {
      throw new Error("Anthropic API returned empty response body");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    let currentToolCall: Partial<ToolCall> | null = null;
    let toolCallJsonBuffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data: ")) continue;
        const dataStr = trimmed.slice(6);
        if (dataStr === "[DONE]") continue;

        try {
          const event = JSON.parse(dataStr);

          if (event.type === "content_block_start") {
            if (event.content_block?.type === "tool_use") {
              currentToolCall = {
                id: event.content_block.id,
                name: event.content_block.name,
              };
              toolCallJsonBuffer = "";
            }
          } else if (event.type === "content_block_delta") {
            if (event.delta?.type === "text_delta") {
              yield { text: event.delta.text };
            } else if (event.delta?.type === "input_json_delta") {
              toolCallJsonBuffer += event.delta.partial_json || "";
            }
          } else if (event.type === "content_block_stop") {
            if (currentToolCall) {
              let parsedArgs = {};
              try {
                parsedArgs = JSON.parse(toolCallJsonBuffer || "{}");
              } catch {
                parsedArgs = {};
              }

              yield {
                toolCall: {
                  id: currentToolCall.id || `call_${Date.now()}`,
                  name: currentToolCall.name || "unknown",
                  arguments: parsedArgs,
                },
              };
              currentToolCall = null;
              toolCallJsonBuffer = "";
            }
          } else if (event.type === "message_delta") {
            if (event.delta?.stop_reason) {
              const reason =
                event.delta.stop_reason === "tool_use"
                  ? "tool_calls"
                  : event.delta.stop_reason === "max_tokens"
                    ? "length"
                    : "stop";
              yield { finishReason: reason };
            }
          }
        } catch {
          // Skip unparseable SSE chunks
        }
      }
    }
  }

  private formatMessages(messages: ChatMessage[]): AnthropicMessagePayload[] {
    const formatted: AnthropicMessagePayload[] = [];

    for (const m of messages) {
      if (m.role === "system") {
        continue; // System prompt handled in payload.system
      }

      if (m.role === "tool") {
        formatted.push({
          role: "user",
          content: [
            {
              type: "tool_result",
              tool_use_id: m.toolCallId || "tool_call",
              content: m.content,
            },
          ],
        });
      } else if (m.role === "assistant") {
        if (m.toolCalls && m.toolCalls.length > 0) {
          const contentBlocks: AnthropicContentBlock[] = [];
          if (m.content) {
            contentBlocks.push({ type: "text", text: m.content });
          }
          for (const tc of m.toolCalls) {
            contentBlocks.push({
              type: "tool_use",
              id: tc.id,
              name: tc.name,
              input: tc.arguments,
            });
          }
          formatted.push({
            role: "assistant",
            content: contentBlocks,
          });
        } else {
          formatted.push({
            role: "assistant",
            content: m.content || "",
          });
        }
      } else {
        formatted.push({
          role: "user",
          content: m.content || "",
        });
      }
    }

    return formatted;
  }
}
