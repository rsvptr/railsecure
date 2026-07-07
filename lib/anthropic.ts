import Anthropic from "@anthropic-ai/sdk";

let cachedClient: Anthropic | null = null;

export const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL ?? "claude-opus-4-8";
export const ANTHROPIC_FAST_MODEL =
  process.env.ANTHROPIC_FAST_MODEL ?? "claude-opus-4-8";

export class MissingApiKeyError extends Error {
  constructor() {
    super("ANTHROPIC_API_KEY is missing.");
    this.name = "MissingApiKeyError";
  }
}

export function getAnthropicClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    throw new MissingApiKeyError();
  }

  if (!cachedClient) {
    cachedClient = new Anthropic({ apiKey });
  }

  return cachedClient;
}
