import { z } from "zod";

export const ResetPasswordFormSchema = z
  .object({
    new_password1: z.string().min(1, "Password is required"),
    new_password2: z.string().min(1, "Confirm the password"),
  })
  .refine((data) => data.new_password1 === data.new_password2, {
    message: "Passwords don't match",
    path: ["new_password2"],
  });
