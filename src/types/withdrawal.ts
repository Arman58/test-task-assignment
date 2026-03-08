/** Withdrawal entity as returned by API */
export type Withdrawal = {
  id: string;
  amount: string;
  currency: string;
  destination: string;
  status: WithdrawalStatus;
  created_at: string;
};

export type WithdrawalStatus = "pending" | "processing" | "completed" | "failed";

export type CreateWithdrawalBody = {
  amount: string;
  destination: string;
  currency?: string;
};

export type CreateWithdrawalResponse = Withdrawal;
