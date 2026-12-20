export type MessageRole = "user" | "assistant" | "system" | "tool";

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
}

export interface ChatMessage {
  role: MessageRole;
  content: string;
  toolCalls?: ToolCall[];
  toolCallId?: string;
  name?: string;
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export interface StreamChunk {
  text?: string;
  toolCall?: ToolCall;
  finishReason?: "stop" | "tool_calls" | "length" | null;
}

export interface LLMProvider {
  name: string;
  chatStream(messages: ChatMessage[], tools?: ToolDefinition[]): AsyncIterable<StreamChunk>;
}
