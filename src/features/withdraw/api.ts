import { getApiBase, API_PATHS } from "@/shared/constants/api";
import type { CreateWithdrawalBody, CreateWithdrawalResponse } from "@/types/withdrawal";

const DEFAULT_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isNetworkError(e: unknown): boolean {
  if (e instanceof TypeError && e.message === "Failed to fetch") return true;
  if (e instanceof Error && /network|fetch|connection/i.test(e.message)) return true;
  return false;
}

export type CreateWithdrawalResult =
  | { ok: true; data: CreateWithdrawalResponse }
  | { ok: false; status: number; error: string; isConflict?: boolean };

export async function createWithdrawal(
  body: CreateWithdrawalBody,
  idempotencyKey: string,
  options?: { baseUrl?: string; retries?: number }
): Promise<CreateWithdrawalResult> {
  const baseUrl = options?.baseUrl ?? getApiBase();
  const retries = options?.retries ?? DEFAULT_RETRIES;
  const url = `${baseUrl}${API_PATHS.withdrawals}`;

  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "idempotency-key": idempotencyKey,
        },
        body: JSON.stringify({ ...body, currency: body.currency ?? "USDT" }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
      };

      if (res.status === 409) {
        return {
          ok: false,
          status: 409,
          error:
            data?.message ??
            "This withdrawal was already submitted with a different amount or destination. Please use a new request.",
          isConflict: true,
        };
      }

      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          error: data?.error ?? data?.message ?? `Request failed (${res.status})`,
        };
      }

      return { ok: true, data: data as CreateWithdrawalResponse };
    } catch (e) {
      lastError = e;
      if (!isNetworkError(e) || attempt === retries) throw e;
      await delay(RETRY_DELAY_MS);
    }
  }

  throw lastError;
}

