import { z } from "zod";
import {
  isNumericString,
  isPositiveNumberString,
  getAmountErrorMessage,
} from "./validation";

export const withdrawFormSchema = z.object({
  amount: z
    .string()
    .refine(isNumericString, getAmountErrorMessage("numeric"))
    .refine(isPositiveNumberString, getAmountErrorMessage("positive")),
  destination: z.string().min(1, "Destination is required"),
  confirm: z.boolean().refine((v) => v === true, "You must confirm the withdrawal"),
});

export type WithdrawFormValues = z.infer<typeof withdrawFormSchema>;
