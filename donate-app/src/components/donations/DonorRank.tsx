import Image from "next/image";
import Link from "next/link";
import React from "react";
import firstRankIcon from "../../../public/images/first-rank-icon.svg";
import secondRankIcon from "../../../public/images/second-rank-icon.svg";
import thirdRankIcon from "../../../public/images/third-rank-icon.svg";
import coinIcon from "../../../public/images/coin-icon.svg";
import verifiedIcon from "../../../public/images/verified-icon.svg";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export interface DonorRankProps {
  rank: number;
  username: string;
  avatar?: string | null;
  verified?: boolean;
  score: number;
}

const formatter = Intl.NumberFormat("en", { notation: "compact" });

export default function DonorRank({
  rank,
  username,
  avatar,
  verified,
  score,
}: DonorRankProps) {
  let rankDisplay: React.ReactNode = (
    <span className="text-sm font-semibold text-muted-foreground">{rank}</span>
  );
  if (rank === 1) {
    rankDisplay = (
      <Image src={firstRankIcon} alt="1st" width={22} height={22} className="shrink-0" />
    );
  } else if (rank === 2) {
    rankDisplay = (
      <Image src={secondRankIcon} alt="2nd" width={22} height={22} className="shrink-0" />
    );
  } else if (rank === 3) {
    rankDisplay = (
      <Image src={thirdRankIcon} alt="3rd" width={22} height={22} className="shrink-0" />
    );
  }

  const profileHref = `/user/${encodeURIComponent(username)}`;

  return (
    <div className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 w-full py-2 px-2 border-b border-border/60 last:border-b-0">
      <div className="flex items-center justify-center">{rankDisplay}</div>
      <Link
        href={profileHref}
        className="group flex items-center gap-2 min-w-0"
        title={`View ${username}'s profile`}
      >
        <Avatar className="h-6 w-6 shrink-0 transition-opacity group-hover:opacity-80">
          {avatar && <AvatarImage src={avatar} alt={username} />}
          <AvatarFallback className="text-[10px]">
            {username.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span className="truncate text-sm font-medium group-hover:underline">
          {username}
        </span>
        {verified && (
          <Image
            src={verifiedIcon}
            alt="Verified"
            width={14}
            height={14}
            className="shrink-0"
            title="Verified account"
          />
        )}
      </Link>
      <div className="flex items-center justify-end gap-1.5 text-sm font-semibold tabular-nums shrink-0">
        <span>{formatter.format(score)}</span>
        <Image
          priority
          src={coinIcon}
          width={18}
          height={18}
          alt="coinIcon"
          className="shrink-0"
        />
      </div>
    </div>
  );
}
