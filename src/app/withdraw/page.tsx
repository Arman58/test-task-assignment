"use client";

import {
  useWithdrawStore,
  WithdrawForm,
  WithdrawSuccess,
} from "@/features/withdraw";
import styles from "./page.module.css";

export default function WithdrawPage() {
  const {
    amount,
    destination,
    confirm,
    status,
    error,
    lastWithdrawal,
    isSubmitting,
    setAmount,
    setDestination,
    setConfirm,
    submit,
    resetForm,
  } = useWithdrawStore();

  const showForm = status === "idle" || status === "loading" || status === "error";

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Withdraw USDT</h1>

      {status === "success" && lastWithdrawal && (
        <WithdrawSuccess withdrawal={lastWithdrawal} onNewWithdrawal={resetForm} />
      )}

      {showForm && (
        <WithdrawForm
          amount={amount}
          destination={destination}
          confirm={confirm}
          isSubmitting={isSubmitting}
          error={error}
          onAmountChange={setAmount}
          onDestinationChange={setDestination}
          onConfirmChange={setConfirm}
          onSubmit={submit}
        />
      )}
    </main>
  );
}
