"use server";
import * as z from "zod";
import { ForgotPasswordFormSchema } from "@/components/forms/schema/ForgotPasswordFormSchema";
import { fetchApi } from "@/utils/common";

export const forgotPassword = async (
  data: z.infer<typeof ForgotPasswordFormSchema>
) => {
  const validatedFields = ForgotPasswordFormSchema.safeParse(data);
  if (!validatedFields.success) {
    throw new Error("Invalid fields!");
  }

  const res = await fetchApi("/dj-rest-auth/password/reset/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: validatedFields.data.email,
    }),
  });

  if (res.ok) {
    return await res.json();
  }

  throw new Error(res.statusText);
};
