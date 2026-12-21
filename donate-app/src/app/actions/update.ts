"use server";
import * as z from "zod";
import { UpdateUserFormSchema } from "@/components/forms/schema/UpdateUserFormSchema";
import { auth } from "@/auth";
import { DEFAULT_LOGOUT_REDIRECT } from "@/routes";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { fetchApi } from "@/utils/common";

export const update = async (formData: FormData) => {
  const cookieStore = cookies();
  const session = await auth();

  if (!session) {
    console.log("session is invalid");
    redirect(DEFAULT_LOGOUT_REDIRECT);
  }

  // form validation is done on client side here

  if (formData.get("new_password1")) {
    const res = await fetchApi("/dj-rest-auth/password/change/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access}`,
        "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
      },
      credentials: "include",
      body: JSON.stringify({
        new_password1: formData.get("new_password1"),
        new_password2: formData.get("new_password2"),
      }),
    });
    if (!res.ok) {
      throw new Error(await res.text());
    }
  }

  console.log("server side fd: ", formData);
  const res = await fetchApi("/dj-rest-auth/user/", {
    method: "PUT",
    body: formData,
    credentials: "include",
    headers: {
      Authorization: `Bearer ${session.access}`,
      "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
    },
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }
};
