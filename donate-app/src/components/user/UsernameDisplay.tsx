import React from "react";
import Image from "next/image";
import verifiedIcon from "@/../public/images/verified-icon.svg";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { UserDataProps } from "@/auth";

export interface UsernameDisplayProps {
  user: UserDataProps;
}

export default function UsernameDisplay({ user }: UsernameDisplayProps) {
  return (
    <div className="flex items-center gap-4 flex-wrap">
      <Avatar className="h-16 w-16 shrink-0">
        <AvatarImage src={`${user.avatar}`} alt={user.username} />
        <AvatarFallback>
          <AvatarImage
            src="/media/default/avatar.png"
            alt={user.username}
          />
        </AvatarFallback>
      </Avatar>
      <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
        {user.username}
      </h1>
      {user.verified && (
        <Image src={verifiedIcon} alt="checkmarkIcon" className="shrink-0" />
      )}
    </div>
  );
}
