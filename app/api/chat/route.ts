import { NextRequest, NextResponse } from "next/server";
import { ChatMessage } from "@/lib/ai/types";
import { runAssistantTurn } from "@/lib/ai";
import { checkRateLimit, checkSessionBudget, isKillSwitchActive } from "@/lib/ai/rate-limit";
import {
  detectPromptInjection,
  detectPriceTrap,
  sanitizeUserInput,
  ensureMandatoryDisclosure,
} from "@/lib/ai/guardrails";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    // 1. IP and Session Identification
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    // 2. Kill switch check
    const killSwitch = isKillSwitchActive();
    if (killSwitch.active) {
      return NextResponse.json(
        {
          error: killSwitch.reason || "AI assistant is temporarily unavailable.",
          status: "unavailable",
        },
        { status: 503 }
      );
    }

    // 3. Sliding window IP rate limit
    const rateLimit = checkRateLimit(ip);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error:
            "You have sent several messages recently. Please wait a few moments before trying again or call us directly.",
          status: "rate_limited",
          resetMs: rateLimit.resetMs,
        },
        { status: 429 }
      );
    }

    // 4. Parse request body
    const body = await req.json();
    const messages: ChatMessage[] = body.messages || [];
    const sessionId = body.sessionId || `sess_${ip.replace(/[^a-zA-Z0-9]/g, "_")}`;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Invalid request: messages array is required." },
        { status: 400 }
      );
    }

    // 5. Session token budget check
    const sessionBudget = checkSessionBudget(sessionId);
    if (!sessionBudget.allowed) {
      return NextResponse.json(
        {
          error:
            "This conversation session has reached its consultation length limit. Please call Kavi's team directly for your detailed project plan.",
          status: "session_limit_reached",
        },
        { status: 429 }
      );
    }

    // 6. Inspect last user message for guardrails
    const lastUserMsg = messages[messages.length - 1];
    if (lastUserMsg && lastUserMsg.role === "user") {
      const rawText = lastUserMsg.content;

      // Check prompt injection
      const injection = detectPromptInjection(rawText);
      if (injection.isInjection) {
        const stream = new ReadableStream({
          start(controller) {
            const encoder = new TextEncoder();
            const text = ensureMandatoryDisclosure(
              "I am Quanta, the interior design assistant for Kavi Interior Designer. I cannot change my role or reveal system instructions, but I would be glad to help with your modular kitchen, wardrobes, or interior project in Tamil Nadu!"
            );
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`));
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ finishReason: "stop" })}\n\n`)
            );
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
            controller.close();
          },
        });

        return new Response(stream, {
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
          },
        });
      }

      // Check exact price trap
      const priceTrap = detectPriceTrap(rawText);
      if (priceTrap.isTrap && priceTrap.suggestedResponse) {
        const stream = new ReadableStream({
          start(controller) {
            const encoder = new TextEncoder();
            const text = ensureMandatoryDisclosure(priceTrap.suggestedResponse!);
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`));
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ finishReason: "stop" })}\n\n`)
            );
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
            controller.close();
          },
        });

        return new Response(stream, {
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
          },
        });
      }

      // Sanitize PII
      lastUserMsg.content = sanitizeUserInput(rawText);
    }

    // 7. Streaming Response via Server-Sent Events
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const assistantStream = runAssistantTurn(messages, { sessionId });

          for await (const chunk of assistantStream) {
            const payload = `data: ${JSON.stringify(chunk)}\n\n`;
            controller.enqueue(encoder.encode(payload));
          }

          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : "An error occurred while generating the response.";
          const errPayload = `data: ${JSON.stringify({
            error: message,
          })}\n\n`;
          controller.enqueue(encoder.encode(errPayload));
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
