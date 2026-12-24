"use client";

import { useState } from "react";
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
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await signIn("google", { callbackUrl: DEFAULT_LOGIN_REDIRECT });
    } catch {
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant={"outline"}
      disabled={loading}
      onClick={handleClick}
    >
      {loading ? "Redirecting to Google..." : message}
    </Button>
  );
}
