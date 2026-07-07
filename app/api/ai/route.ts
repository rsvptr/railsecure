import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { MissingApiKeyError } from "@/lib/anthropic";
import { GuardrailError } from "@/lib/guardrails";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import {
  answerComplianceQuestion,
  answerReferenceQuestion,
  analyzePastedEmail,
  compareGuideDraft,
  explainCve,
  evaluatePhishingExplanation,
  evaluateScenario,
  generateGuide,
  generatePhishingEmail,
  generateQuiz,
  generateScenario,
  rewriteFollowUp,
} from "@/lib/railsecure-ai";
import { AiActionSchema } from "@/lib/schemas";

export const runtime = "nodejs";
export const maxDuration = 60;

const AiRequestSchema = z.object({
  action: AiActionSchema,
  payload: z.unknown(),
});

// Each AI action spends model budget. This ceiling is set to stop automated
// abuse (a script draining the key does hundreds a minute) while leaving ample
// headroom for a whole team sharing one corporate egress IP.
const AI_RATE_LIMIT = 30;
const AI_RATE_WINDOW_MS = 60_000;

export async function POST(request: Request) {
  try {
    const key = clientKey(request, "ai");
    if (key) {
      const limit = rateLimit(key, AI_RATE_LIMIT, AI_RATE_WINDOW_MS);
      if (!limit.ok) {
        return NextResponse.json(
          {
            error: "Too many requests. Please wait a moment and try again.",
            code: "RATE_LIMITED",
          },
          { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
        );
      }
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }

    const { action, payload } = AiRequestSchema.parse(body);

    const data = await (async () => {
      switch (action) {
        case "phishing.generate":
          return generatePhishingEmail(payload);
        case "phishing.evaluate":
          return evaluatePhishingExplanation(payload);
        case "phishing.analyze":
          return analyzePastedEmail(payload);
        case "scenario.generate":
          return generateScenario(payload);
        case "scenario.evaluate":
          return evaluateScenario(payload);
        case "guide.generate":
          return generateGuide(payload);
        case "guide.compare":
          return compareGuideDraft(payload);
        case "compliance.answer":
          return answerComplianceQuestion(payload);
        case "reference.answer":
          return answerReferenceQuestion(payload);
        case "cve.explain":
          return explainCve(payload);
        case "followup.rewrite":
          return rewriteFollowUp(payload);
        case "quiz.generate":
          return generateQuiz(payload);
      }
    })();

    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof GuardrailError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }

    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: error.issues[0]?.message ?? "Invalid request payload.",
          code: "INVALID_REQUEST",
        },
        { status: 400 },
      );
    }

    if (
      error instanceof MissingApiKeyError ||
      error instanceof Anthropic.AuthenticationError
    ) {
      console.error("AI route failed: invalid or missing Anthropic API key.");
      return NextResponse.json(
        {
          error: "The AI service is not configured. Check the ANTHROPIC_API_KEY environment variable.",
          code: "ASSISTANT_NOT_CONFIGURED",
        },
        { status: 500 },
      );
    }

    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        {
          error: "The assistant is handling too many requests right now. Wait a moment and try again.",
          code: "ASSISTANT_BUSY",
        },
        { status: 429 },
      );
    }

    if (error instanceof Anthropic.APIConnectionError) {
      return NextResponse.json(
        {
          error: "The assistant could not be reached. Check the connection and try again.",
          code: "ASSISTANT_UNREACHABLE",
        },
        { status: 502 },
      );
    }

    console.error("AI route failed:", error);
    return NextResponse.json(
      {
        error: "The assistant could not complete that request right now. Please try again.",
        code: "ASSISTANT_UNAVAILABLE",
      },
      { status: 500 },
    );
  }
}
