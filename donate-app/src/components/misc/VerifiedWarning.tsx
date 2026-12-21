"use client";
import { useState } from "react";
import { Button } from "../ui/button";
import { X } from "lucide-react";
import { useToast } from "../ui/use-toast";
import { verifyEmail } from "@/app/actions/verifyEmail";
import { useSession } from "next-auth/react";
import { revalidatePath } from "next/cache";

export default function VerifiedWarning() {
  const { toast } = useToast();
  const [display, setDisplay] = useState(true);
  const session = useSession();

  return (
    display && (
      <div className="bg-btnactionsecondary flex grow items-center justify-center p-1">
        <div className="mr-auto invisible"></div>
        <div className="flex items-center gap-2">
          <span>
            Your account is not verified. Account verification is needed to
            donate, subscribe or gift.
          </span>
          <Button
            variant="outline"
            size="sm"
            className="bg-btnactionsecondary border-white hover:bg-[#b694ff]"
            onClick={() => {
              return new Promise(async (resolve, reject) => {
                try {
                  await verifyEmail();
                  toast({
                    variant: "success",
                    title: "Verification email sent!",
                    description: "check the email associated with your account",
                  });
                } catch (error: any) {
                  toast({
                    variant: "destructive",
                    title: "Failed to send verification email!",
                    description:
                      "double check your account information is up to date",
                  });
                }
                resolve("submitted");
              });
            }}
          >
            verify
          </Button>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="bg-btnactionsecondary border-white hover:bg-[#b694ff] ml-auto"
          onClick={() => {
            session.update({
              hideVerify: true,
            });
            setDisplay(false);
          }}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    )
  );
}
