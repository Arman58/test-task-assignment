/** Empty on client (same origin), fallback for SSR/tests. */
export function getApiBase(): string {
  if (typeof window !== "undefined") return "";
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export const API_PATHS = {
  withdrawals: "/api/v1/withdrawals",
} as const;
