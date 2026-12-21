"use server";
import { auth } from "@/auth";
import { DEFAULT_LOGOUT_REDIRECT } from "@/routes";
import { fetchApi } from "@/utils/common";
import { redirect } from "next/navigation";

export const verifyEmail = async () => {
  const session = await auth();

  if (!session) {
    console.log("session is invalid");
    redirect(DEFAULT_LOGOUT_REDIRECT);
  }

  const res = await fetchApi("/dj-rest-auth/registration/resend-email/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: session.user?.email,
    }),
  });

  if (res.ok) {
    return await res.json();
  }

  throw new Error(res.statusText);
};
