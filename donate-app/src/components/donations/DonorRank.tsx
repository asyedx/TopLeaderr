import Image from "next/image";
import React from "react";
import firstRankIcon from "../../../public/images/first-rank-icon.svg";
import secondRankIcon from "../../../public/images/second-rank-icon.svg";
import thirdRankIcon from "../../../public/images/third-rank-icon.svg";
import coinIcon from "../../../public/images/coin-icon.svg";

export interface DonorRankProps {
  rank: number;
  username: string;
  score: number;
}

const formatter = Intl.NumberFormat("en", { notation: "compact" });

export default function DonorRank({ rank, username, score }: DonorRankProps) {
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

  return (
    <div className="grid grid-cols-[2rem_1fr_auto] items-center gap-3 w-full py-2 px-2 border-b border-border/60 last:border-b-0">
      <div className="flex items-center justify-center">{rankDisplay}</div>
      <div className="truncate text-sm font-medium">{username}</div>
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
