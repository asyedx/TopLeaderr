import React from "react";
import Link from "next/link";
import LeaderboardCard from "./LeaderboardCard";
import DonorRank from "./DonorRank";
import { Button } from "../ui/button";
import { TopDonorEntry } from "@/app/actions/dashboard";

export interface LeaderboardItemProps {
  username: string;
  score: number;
  rank: number;
  cardWidth?: number;
  periodLabel?: string;
  donors?: TopDonorEntry[];
  href?: string;
}

let formatter = Intl.NumberFormat("en", { notation: "standard" });

export default function LeaderboardItem(props: LeaderboardItemProps) {
  const {
    username,
    score,
    rank,
    cardWidth,
    periodLabel = "All Time",
    donors = [],
    href = `/creator/${encodeURIComponent(username)}`,
  } = props;

  return (
    <div className="flex w-full min-w-0">
      <LeaderboardCard
        title={username}
        titleHref={href}
        subtitle={formatter.format(score)}
        rank={rank}
        periodLabel={periodLabel}
        className="border-blue-500/60"
      >
        {donors.length > 0 ? (
          donors.map((donor, idx) => (
            <DonorRank
              key={donor.id ?? `${donor.username}-${idx}`}
              rank={idx + 1}
              username={donor.username}
              score={donor.score}
            />
          ))
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">
            No donors yet
          </p>
        )}

        <Button
          variant="outline"
          asChild
          className="border rounded-xl border-textcolor mt-4 self-center w-40"
        >
          <Link href={href}>See All</Link>
        </Button>
      </LeaderboardCard>
    </div>
  );
}
