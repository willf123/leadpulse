import "server-only";
import { IntegrationStatus } from "./types";

/**
 * API keys come only from environment variables (.env locally, the host's
 * secret store in production). They are never written to .data/workspace.json
 * and never sent to the browser.
 */
export interface Secrets {
  apifyToken: string;
  anymailfinderKey: string;
  anthropicKey: string;
  instantlyKey: string;
  publicApiKey: string;
}

function read(name: string): string {
  return (process.env[name] ?? "").trim();
}

export function getSecrets(): Secrets {
  return {
    apifyToken: read("APIFY_API_TOKEN"),
    anymailfinderKey: read("ANYMAILFINDER_API_KEY"),
    anthropicKey: read("ANTHROPIC_API_KEY"),
    instantlyKey: read("INSTANTLY_API_KEY"),
    publicApiKey: read("LEADPULSE_API_KEY"),
  };
}

export function getIntegrationStatus(): IntegrationStatus {
  const s = getSecrets();
  return {
    apify: Boolean(s.apifyToken),
    anymailfinder: Boolean(s.anymailfinderKey),
    anthropic: Boolean(s.anthropicKey),
    instantly: Boolean(s.instantlyKey),
    publicApi: Boolean(s.publicApiKey),
  };
}
