import React from "react";
import Link from "next/link";
import coinIcon from "../../../public/images/coin-icon.svg";
import firstRankCrownIcon from "../../../public/images/first-rank-crown-icon.svg";
import secondRankCrownIcon from "../../../public/images/second-rank-crown-icon.svg";
import thirdRankCrownIcon from "../../../public/images/third-rank-crown-icon.svg";
import Image from "next/image";
import { CardProps } from "../layout/Card";
import { cn } from "@/lib/utils";

export interface LeaderbaordCardProps extends CardProps {
  rank: number;
  periodLabel?: string;
  titleHref?: string;
}

export default function LeaderboardCard(props: LeaderbaordCardProps) {
  const {
    width,
    title,
    subtitle,
    rank,
    periodLabel = "All Time",
    titleHref,
    className,
    children,
    ...otherProps
  } = props;

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2 p-5 rounded-xl border border-border bg-secondary/20 w-full min-w-0",
        className
      )}
      {...otherProps}
    >
      <div className="flex items-center justify-center gap-2 w-full min-w-0">
        {rank > 0 && (
          <span className="text-lg font-bold text-muted-foreground shrink-0">
            {rank}.
          </span>
        )}
        <h2 className="text-xl font-bold truncate">
          {titleHref ? (
            <Link href={titleHref} className="hover:underline">
              {title}
            </Link>
          ) : (
            title
          )}
        </h2>
      </div>

      {subtitle && (
        <div className="flex text-lg font-semibold justify-center items-center gap-1.5 tabular-nums">
          <span>{subtitle}</span>
          <Image priority src={coinIcon} width={20} height={20} alt="coinIcon" />
        </div>
      )}

      {rank === 1 && (
        <Image
          priority
          src={firstRankCrownIcon}
          alt="firstRankCrownIcon"
          className="my-1"
        />
      )}
      {rank === 2 && (
        <Image
          priority
          src={secondRankCrownIcon}
          alt="secondRankCrownIcon"
          className="my-1"
        />
      )}
      {rank === 3 && (
        <Image
          priority
          src={thirdRankCrownIcon}
          alt="thirdRankCrownIcon"
          className="my-1"
        />
      )}

      <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
        {periodLabel}
      </p>

      <div className="flex flex-col w-full mt-1">{children}</div>
    </div>
  );
}
