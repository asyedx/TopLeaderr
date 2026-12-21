"use server";
import { signOut } from "@/auth";
import { DEFAULT_LOGOUT_REDIRECT } from "@/routes";
import { fetchApi } from "@/utils/common";
import { unsetCookies } from "@/utils/cookieUtils";

export const logout = async () => {
  const res = await fetchApi("/dj-rest-auth/logout/", {
    method: "POST",
    credentials: "include",
  });
  await unsetCookies(["csrftoken"]);
  console.log("response: ", await res.json());
  await signOut({ redirectTo: DEFAULT_LOGOUT_REDIRECT });
};
