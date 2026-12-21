"use server";
import * as z from "zod";
import { auth } from "@/auth";
import { DEFAULT_LOGOUT_REDIRECT } from "@/routes";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { fetchApi } from "@/utils/common";

export const disconnectSocialAccount = async (id: string) => {
  const cookieStore = cookies();
  const session = await auth();

  if (!session) {
    console.log("Session is invalid");
    redirect(DEFAULT_LOGOUT_REDIRECT);
  }

  const res = await fetchApi(`/accounts/socialaccounts/${id}/disconnect/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access}`,
      "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
    },
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error("Backend error:", errorText);
    throw new Error(errorText);
  }

  // Return a plain object with a success message
  return { success: true, message: "Social account disconnected successfully" };
};
