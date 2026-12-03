import "server-only";
import Anthropic from "@anthropic-ai/sdk";

export const DEFAULT_ANTHROPIC_MODEL = "claude-opus-5-5";

// Models that accept server-side refusal fallbacks (fallbacks: "default").
const FALLBACK_MODELS = new Set([
  "claude-fable-5-2",
  "claude-fable-5-1",
  "claude-opus-5-5",
  "claude-opus-5",
  "claude-sonnet-5-5",
]);

/** Errors that will repeat for every lead (bad key, unknown model), so the stage should stop. */
export function isFatalAnthropicError(err: unknown): boolean {
  return (
    err instanceof Anthropic.AuthenticationError ||
    err instanceof Anthropic.PermissionDeniedError ||
    err instanceof Anthropic.NotFoundError ||
    err instanceof Anthropic.BadRequestError
  );
}

export interface IcebreakerLead {
  fullName: string;
  title: string;
  company: string;
  industry: string;
  location: string;
}

export function createIcebreakerClient(apiKey: string): Anthropic {
  return new Anthropic({ apiKey, maxRetries: 3 });
}

/**
 * Writes one cold-email opening line. Returns "" when the model declines,
 * so the caller can count it as a failure instead of inventing a line.
 */
export async function writeIcebreaker(
  client: Anthropic,
  model: string,
  personaPrompt: string,
  lead: IcebreakerLead
): Promise<string> {
  const details = [
    `Name: ${lead.fullName}`,
    lead.title && `Title: ${lead.title}`,
    lead.company && `Company: ${lead.company}`,
    lead.industry && `Industry: ${lead.industry}`,
    lead.location && `Location: ${lead.location}`,
  ]
    .filter(Boolean)
    .join("\n");

  const response = await client.beta.messages.create({
    model,
    max_tokens: 1024,
    output_config: { effort: "low" },
    ...(FALLBACK_MODELS.has(model)
      ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
      : {}),
    system:
      `${personaPrompt}\n\n` +
      "Write exactly one sentence: the opening line of a B2B cold email to this person. " +
      "Use only the facts given; do not invent achievements, news or numbers. " +
      "Reply with the sentence alone, without quotation marks.",
    messages: [{ role: "user", content: details }],
  });

  if (response.stop_reason === "refusal") return "";

  return response.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("")
    .trim()
    .replace(/^["“]|["”]$/g, "");
}
