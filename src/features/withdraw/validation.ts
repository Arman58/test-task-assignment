/**
 * Проверяет, что строка представляет число (включая десятичные, например "1.5").
 * Пустая строка не считается числом.
 */
export function isNumericString(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed === "") return false;
  const n = parseFloat(trimmed);
  return !Number.isNaN(n) && Number.isFinite(n);
}

/**
 * Проверяет, что строка представляет число и оно больше нуля.
 * Предполагает, что строка уже прошла проверку на число (например, isNumericString).
 */
export function isPositiveNumberString(value: string): boolean {
  const n = parseFloat(value.trim());
  return !Number.isNaN(n) && n > 0;
}

export type AmountValidationError = "numeric" | "positive";

/**
 * Возвращает код ошибки валидации для поля amount или null, если значение допустимо.
 * Порядок проверок: сначала «только число», затем «больше 0».
 */
export function getAmountValidationError(value: string): AmountValidationError | null {
  if (value.trim() === "") return null;
  if (!isNumericString(value)) return "numeric";
  if (!isPositiveNumberString(value)) return "positive";
  return null;
}

const AMOUNT_ERROR_MESSAGES: Record<AmountValidationError, string> = {
  numeric: "Enter a number",
  positive: "Must be greater than 0",
};

export function getAmountErrorMessage(error: AmountValidationError): string {
  return AMOUNT_ERROR_MESSAGES[error];
}
