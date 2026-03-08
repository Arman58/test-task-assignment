"use client";

import type { Withdrawal } from "@/types/withdrawal";
import styles from "./WithdrawSuccess.module.css";

export type WithdrawSuccessProps = {
  withdrawal: Withdrawal;
  onNewWithdrawal: () => void;
};

export function WithdrawSuccess({ withdrawal, onNewWithdrawal }: WithdrawSuccessProps) {
  return (
    <section aria-live="polite" className={styles.section}>
      <h2 className={styles.title}>Withdrawal created</h2>
      <dl className={styles.dl}>
        <dt>ID</dt>
        <dd>{withdrawal.id}</dd>
        <dt>Amount</dt>
        <dd>
          {withdrawal.amount} {withdrawal.currency}
        </dd>
        <dt>Destination</dt>
        <dd>{withdrawal.destination}</dd>
        <dt>Status</dt>
        <dd>{withdrawal.status}</dd>
      </dl>
      <button type="button" onClick={onNewWithdrawal} className={styles.button}>
        New withdrawal
      </button>
    </section>
  );
}
