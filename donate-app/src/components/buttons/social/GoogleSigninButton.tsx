"use client";

import { Button } from "@/components/ui/button";
import { signIn } from "next-auth/react";
import { DEFAULT_LOGIN_REDIRECT } from "@/routes";
import { UseFormReturn } from "react-hook-form";

export interface GoogleSignInButtonProps {
  form?: UseFormReturn<any>;
  message?: string;
}

export default function GoogleSignInButton(props: GoogleSignInButtonProps) {
  const { message = "Sign in with Google" } = props;
  return (
    <Button
      type="button"
      variant={"outline"}
      onClick={() => signIn("google", { callbackUrl: DEFAULT_LOGIN_REDIRECT })}
    >
      {message}
    </Button>
  );
}
