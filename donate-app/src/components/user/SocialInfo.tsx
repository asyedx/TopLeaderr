"use client";

import React, { useState, useEffect } from "react";
import { Youtube } from "lucide-react";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { handleYouTubeDisplayChange } from "@/app/actions/user";
import { UpdateUserFormProps } from "../forms/UpdateUserForm";
import { signIn } from "next-auth/react";
import { disconnectSocialAccount } from "@/app/actions/disconnectSocialAccount";
import { toast } from "../ui/use-toast";
import { useSearchParams } from "next/navigation";

export interface SocialInfoProps extends UpdateUserFormProps {
  myprofile?: boolean;
}

export default function SocialInfo(props: SocialInfoProps) {
  const { myprofile = false, socialInfo, user } = props;
  const [googleConnected, setGoogleConnected] = useState(!!socialInfo?.google);
  const [youtubeChannel, setYoutubeChannel] = useState(
    socialInfo?.google?.extra_data?.youtube_channel ||
      user?.youtube_channel ||
      ""
  );
  const youtubeChannelTitle =
    socialInfo?.google?.extra_data?.youtube_channel_title || "YouTube";
  const [youtubeDisplay, setYoutubeDisplay] = useState(
    socialInfo?.google?.youtube_display || false
  );
  const searchParams = useSearchParams();

  console.log("google account: ", socialInfo?.google);

  useEffect(() => {
    const error = searchParams.get("error");
    const success = searchParams.get("success");
    if (error) {
      console.log("Error from URL:", error);
      if (error.includes("account already exists")) {
        toast({
          variant: "destructive",
          title: "Account update failed",
          description:
            "This email is already registered to another user. Please log in to that account to link the social account.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Connection failed",
          description: error,
        });
      }
      // Clear the URL parameter
      const url = new URL(window.location.href);
      url.searchParams.delete("error");
      window.history.replaceState({}, "", url.toString());
    } else if (success) {
      toast({
        variant: "success",
        title: "Account updated",
        description: success,
      });
      const url = new URL(window.location.href);
      url.searchParams.delete("success");
      window.history.replaceState({}, "", url.toString());
    }
  }, [searchParams]);

  const handleGoogleDisconnect = async () => {
    if (!socialInfo?.google?.id) {
      console.error("Google account ID is missing.");
      return;
    }

    try {
      const result = await disconnectSocialAccount(
        socialInfo.google.id.toString()
      );

      if (result.success) {
        toast({
          variant: "success",
          title: "Account updated!",
          description: result.message,
        });
        setGoogleConnected(false);
        setYoutubeChannel(""); // Clear YouTube channel info
      }
    } catch (error) {
      console.error("Error disconnecting Google account:", error);
    }
  };

  const handleGoogleConnect = async () => {
    // Trigger Google OAuth workflow (errors will be handled via URL params after redirect)
    await signIn("google", { callbackUrl: "/myprofile" });
  };

  const handleYouTubeCheckboxChange = async (checked: boolean) => {
    setYoutubeDisplay(checked);
    await handleYouTubeDisplayChange(
      checked,
      socialInfo?.google?.id?.toString() || ""
    );
  };

  return (
    <div className="flex flex-col md:flex-row gap-3 items-center flex-wrap">
      <div className="flex flex-col items-center">
        {googleConnected && socialInfo?.google && myprofile && (
          <p>{socialInfo.google.extra_data.name}</p>
        )}
        {googleConnected && youtubeChannel && myprofile ? (
          <div className="flex items-center gap-2">
            <label>Display YouTube info</label>
            <Checkbox
              checked={youtubeDisplay}
              onCheckedChange={(checked) =>
                handleYouTubeCheckboxChange(checked === true)
              }
            />
          </div>
        ) : null}
        {googleConnected && youtubeDisplay && youtubeChannel ? (
          <a
            href={youtubeChannel}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline mt-1"
          >
            <Youtube className="h-5 w-5 text-red-600 shrink-0" />
            <span>{youtubeChannelTitle}</span>
          </a>
        ) : null}
        {myprofile &&
          (googleConnected ? (
            <Button type="button" variant="ghost" onClick={handleGoogleDisconnect}>
              Disconnect Google
            </Button>
          ) : (
            <Button type="button" variant="ghost" onClick={handleGoogleConnect}>
              Connect Google
            </Button>
          ))}
      </div>
    </div>
  );
}
