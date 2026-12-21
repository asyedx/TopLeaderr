"use server";
import * as z from "zod";
import { ResetPasswordFormSchema } from "@/components/forms/schema/ResetPasswordFormSchema";
import { redirect } from "next/navigation";
import { fetchApi } from "@/utils/common";

export const resetPassword = async (
  data: z.infer<typeof ResetPasswordFormSchema>,
  uid: string,
  token: string
) => {
  const validatedFields = ResetPasswordFormSchema.safeParse(data);
  if (!validatedFields.success) {
    throw new Error("Invalid fields!");
  }

  const res = await fetchApi("/dj-rest-auth/password/reset/confirm/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      uid: uid,
      token: token,
      new_password1: validatedFields.data.new_password2,
      new_password2: validatedFields.data.new_password2,
    }),
  });

  if (res.ok) {
    return redirect("/myprofile");
  }

  throw new Error(await res.text());
};
