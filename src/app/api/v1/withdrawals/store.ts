/** In-memory store for demo. Production would use DB. */

export type WithdrawalRecord = {
  id: string;
  amount: string;
  currency: string;
  destination: string;
  status: string;
  created_at: string;
};

const withdrawalsById = new Map<string, WithdrawalRecord>();

export function getWithdrawalById(id: string): WithdrawalRecord | undefined {
  return withdrawalsById.get(id);
}

export function registerWithdrawal(w: WithdrawalRecord): void {
  withdrawalsById.set(w.id, w);
}
