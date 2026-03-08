"use client";

import type { FormEvent } from "react";
import {
  getAmountValidationError,
  getAmountErrorMessage,
  isPositiveNumberString,
} from "../validation";
import styles from "./WithdrawForm.module.css";

export type WithdrawFormProps = {
  amount: string;
  destination: string;
  confirm: boolean;
  isSubmitting: boolean;
  error: string | null;
  onAmountChange: (value: string) => void;
  onDestinationChange: (value: string) => void;
  onConfirmChange: (value: boolean) => void;
  onSubmit: () => void;
};

export function WithdrawForm({
  amount,
  destination,
  confirm,
  isSubmitting,
  error,
  onAmountChange,
  onDestinationChange,
  onConfirmChange,
  onSubmit,
}: WithdrawFormProps) {
  const amountError = getAmountValidationError(amount);
  const amountErrorText = amountError ? getAmountErrorMessage(amountError) : null;
  const isValid =
    isPositiveNumberString(amount) && destination.trim().length > 0 && confirm;
  const submitDisabled = !isValid || isSubmitting;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      {error && (
        <div role="alert" className={styles.alert}>
          {error}
        </div>
      )}

      <label className={styles.label}>
        Amount (USDT)
        <input
          type="text"
          inputMode="decimal"
          value={amount}
          onChange={(e) => onAmountChange(e.target.value)}
          disabled={isSubmitting}
          aria-invalid={!!amountError}
          aria-describedby={amountError ? "amount-err" : undefined}
          className={styles.input}
        />
        {amountErrorText && (
          <span id="amount-err" className={styles.fieldError}>
            {amountErrorText}
          </span>
        )}
      </label>

      <label className={styles.label}>
        Destination
        <input
          type="text"
          value={destination}
          onChange={(e) => onDestinationChange(e.target.value)}
          disabled={isSubmitting}
          aria-invalid={destination.trim().length === 0 && destination.length > 0}
          className={styles.input}
        />
      </label>

      <label className={styles.checkboxLabel}>
        <input
          type="checkbox"
          checked={confirm}
          onChange={(e) => onConfirmChange(e.target.checked)}
          disabled={isSubmitting}
          aria-describedby="confirm-desc"
        />
        <span id="confirm-desc">I confirm this withdrawal</span>
      </label>

      <button type="submit" disabled={submitDisabled} className={styles.button}>
        {isSubmitting ? "Submitting…" : "Submit"}
      </button>
    </form>
  );
}
