"use server";
import { LoginFormSchema } from "@/components/forms/schema/LoginFormSchema";
import { signIn } from "@/auth";
import { AuthError } from "next-auth";
import { DEFAULT_LOGIN_REDIRECT } from "@/routes";
import { LoginInputs } from "@/components/forms/LoginForm";

export const login = async (data: LoginInputs) => {
  const validatedFields = LoginFormSchema.safeParse(data);
  if (!validatedFields.success) {
    throw new Error("Invalid fields!");
  }
  try {
    await signIn("credentials", {
      username: data.username,
      password: data.password,
      remember: data.rememberMe,
      redirectTo: DEFAULT_LOGIN_REDIRECT,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      console.log(error);
      throw new Error("Invalid credentials");
    }

    throw error;
  }
};

export const providerLoginNoRedirect = async (prodiver: string) => {
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";
  try {
    await signIn(prodiver, { redirect: true, state: currentUrl });
  } catch (error) {
    if (error instanceof AuthError) {
      console.log("auth error caught");
      console.log(error);
      throw new Error("Invalid credentials");
    }
    console.log("not auth error caught", error);
    throw error;
  }
};

export const providerLogin = async (prodiver: string) => {
  try {
    await signIn(prodiver, { redirectTo: DEFAULT_LOGIN_REDIRECT });
  } catch (error) {
    if (error instanceof AuthError) {
      console.log("auth error caught");
      console.log(error);
      throw new Error("Invalid credentials");
    }
    console.log("not auth error caught");
    throw error;
  }
};
