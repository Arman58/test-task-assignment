import { create } from "zustand";
import type { Withdrawal } from "@/types/withdrawal";
import { withdrawFormSchema } from "./schema";
import { createWithdrawal as apiCreateWithdrawal } from "./api";

export type { WithdrawFormValues } from "./schema";
export { withdrawFormSchema } from "./schema";

export type WithdrawStatus = "idle" | "loading" | "success" | "error";

const INITIAL_FORM = {
  amount: "",
  destination: "",
  confirm: false,
} as const;

function generateIdempotencyKey(): string {
  return `idem_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}

type WithdrawState = {
  amount: string;
  destination: string;
  confirm: boolean;
  status: WithdrawStatus;
  error: string | null;
  lastWithdrawal: Withdrawal | null;
  isSubmitting: boolean;
  setAmount: (v: string) => void;
  setDestination: (v: string) => void;
  setConfirm: (v: boolean) => void;
  resetForm: () => void;
  submit: () => Promise<void>;
  __resetForTests: () => void;
};

export const useWithdrawStore = create<WithdrawState>((set, get) => ({
  ...INITIAL_FORM,
  status: "idle",
  error: null,
  lastWithdrawal: null,
  isSubmitting: false,

  setAmount: (amount) => set({ amount, error: null }),
  setDestination: (destination) => set({ destination, error: null }),
  setConfirm: (confirm) => set({ confirm, error: null }),

  resetForm: () =>
    set({
      ...INITIAL_FORM,
      status: "idle",
      error: null,
      isSubmitting: false,
      lastWithdrawal: get().lastWithdrawal,
    }),

  __resetForTests: () =>
    set({
      ...INITIAL_FORM,
      status: "idle",
      error: null,
      lastWithdrawal: null,
      isSubmitting: false,
    }),

  submit: async () => {
    if (get().isSubmitting) return;

    const { amount, destination, confirm } = get();
    const parsed = withdrawFormSchema.safeParse({ amount, destination, confirm });

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      const msg =
        [fieldErrors.amount?.[0], fieldErrors.destination?.[0], fieldErrors.confirm?.[0]]
          .filter(Boolean)
          .join(" ") || "Invalid form";
      set({ error: msg, status: "error" });
      return;
    }

    set({ isSubmitting: true, status: "loading", error: null });

    try {
      const idempotencyKey = generateIdempotencyKey();
      const result = await apiCreateWithdrawal(
        {
          amount: parsed.data.amount,
          destination: parsed.data.destination,
          currency: "USDT",
        },
        idempotencyKey
      );

      if (result.ok) {
        set({ isSubmitting: false, status: "success", error: null, lastWithdrawal: result.data });
        return;
      }

      set({ isSubmitting: false, status: "error", error: result.error });
    } catch {
      set({ isSubmitting: false, status: "error", error: "Network error. Please try again." });
    }
  },
}));
