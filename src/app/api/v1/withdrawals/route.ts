import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { registerWithdrawal } from "./store";

const CreateWithdrawalSchema = z.object({
  amount: z.string().refine((v) => {
    const n = parseFloat(v);
    return !Number.isNaN(n) && n > 0;
  }, "amount must be > 0"),
  destination: z.string().min(1, "destination is required"),
  currency: z.string().optional(),
});

/** In-memory store for demo. Key: idempotency_key -> { withdrawal, body } */
const idempotencyStore = new Map<
  string,
  { withdrawal: { id: string; amount: string; currency: string; destination: string; status: string; created_at: string }; body: unknown }
>();

let idCounter = 1;

function createWithdrawal(
  amount: string,
  destination: string,
  currency: string
): { id: string; amount: string; currency: string; destination: string; status: string; created_at: string } {
  const id = `wd_${String(idCounter++).padStart(6, "0")}`;
  return {
    id,
    amount,
    currency,
    destination,
    status: "pending",
    created_at: new Date().toISOString(),
  };
}

export async function POST(request: NextRequest) {
  const idempotencyKey = request.headers.get("idempotency-key");
  if (!idempotencyKey || idempotencyKey.length < 1) {
    return NextResponse.json(
      { error: "idempotency-key header is required" },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = CreateWithdrawalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const { amount, destination } = parsed.data;
  const currency = parsed.data.currency ?? "USDT";

  const existing = idempotencyStore.get(idempotencyKey);
  if (existing) {
    const sameBody =
      JSON.stringify({ amount, destination, currency }) ===
      JSON.stringify({
        amount: existing.withdrawal.amount,
        destination: existing.withdrawal.destination,
        currency: existing.withdrawal.currency,
      });
    if (!sameBody) {
      return NextResponse.json(
        {
          error: "Idempotency conflict",
          message: "A withdrawal with a different payload was already submitted with this idempotency key.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(existing.withdrawal, { status: 200 });
  }

  const withdrawal = createWithdrawal(amount, destination, currency);
  idempotencyStore.set(idempotencyKey, { withdrawal, body });
  registerWithdrawal(withdrawal);
  return NextResponse.json(withdrawal, { status: 201 });
}
