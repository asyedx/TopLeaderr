"use server";
import * as z from "zod";
import { RegisterFormSchema } from "@/components/forms/schema/RegisterFormSchema";
import { headers, cookies } from "next/headers";
import { login } from "./login";
import { RegisterInputs } from "@/components/forms/RegisterForm";
import { fetchApi } from "@/utils/common";

const axios = require("axios");

const cookieStore = cookies();
export const register = async (formData: FormData) => {
  // add default path
  // if (!formData.get("avatar")) {
  //   const avatarFileName = formData.get("avatar");
  //   formData.set("avatar", `/media/uploads/${avatarFileName}`);
  // }

  console.log("right before submit: ", formData);

  const res = await fetchApi("/dj-rest-auth/registration/", {
    method: "POST",
    credentials: "include",
    mode: "cors",
    body: formData,
  });

  if (!res.ok) {
    const result = (await res.text()).substring(0, 255);
    throw new Error(result);
  }

  console.log("got response:", await res.json());
  // set cookies appropriately
  // setCookies(res.headers.getSetCookie());

  //login
  return login({
    username: formData.get("username") as string,
    password: formData.get("password") as string,
    rememberMe: false,
  });
};
