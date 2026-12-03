import "server-only";

export interface EmailLookup {
  email: string;
  status: "valid" | "risky" | "not_found";
}

/** Errors that mean every later lookup will fail too, so the stage should stop. */
export class AnymailfinderFatalError extends Error {}

/**
 * Single-person lookup, same endpoint and auth as the scrape-leads skill:
 * POST /v5.1/find-email/person with the raw key in Authorization.
 */
export async function findPersonEmail(
  apiKey: string,
  person: { firstName: string; lastName: string; domain: string; company: string }
): Promise<EmailLookup> {
  const body: Record<string, string> = {
    full_name: `${person.firstName} ${person.lastName}`.trim(),
    first_name: person.firstName,
  };
  if (person.lastName) body.last_name = person.lastName;
  if (person.domain) body.domain = person.domain;
  if (person.company) body.company_name = person.company;
  if (!body.domain && !body.company_name) return { email: "", status: "not_found" };

  const res = await fetch("https://api.anymailfinder.com/v5.1/find-email/person", {
    method: "POST",
    headers: { Authorization: apiKey, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(180_000),
  });

  if (res.status === 401 || res.status === 402 || res.status === 403 || res.status === 429) {
    const text = await res.text().catch(() => "");
    throw new AnymailfinderFatalError(
      `Anymailfinder ${res.status}: ${text.slice(0, 200) || res.statusText}`
    );
  }
  if (res.status === 404) return { email: "", status: "not_found" };
  if (!res.ok) {
    throw new Error(`Anymailfinder ${res.status}: ${res.statusText}`);
  }

  const data = (await res.json()) as { email?: string | null; email_status?: string };
  const email = (data.email ?? "").trim().toLowerCase();
  if (!email) return { email: "", status: "not_found" };
  if (data.email_status === "valid") return { email, status: "valid" };
  if (data.email_status === "risky") return { email, status: "risky" };
  return { email: "", status: "not_found" };
}
