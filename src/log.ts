/** Structured API request logs. Never include keys, Authorization headers, or secrets. */
export type ApiTier = "free" | "paid";

export function tierFromKey(apiKey?: string): ApiTier {
  return apiKey ? "paid" : "free";
}

export function logApiCall(entry: {
  endpoint: string;
  tier: ApiTier;
  status: number;
  verdict?: string | null;
}) {
  const line: { msg: "api_call"; endpoint: string; tier: ApiTier; status: number; verdict?: string } = {
    msg: "api_call",
    endpoint: entry.endpoint,
    tier: entry.tier,
    status: entry.status,
  };
  if (entry.verdict) line.verdict = entry.verdict;
  console.log(JSON.stringify(line));
}
