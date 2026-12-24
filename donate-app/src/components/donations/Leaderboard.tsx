import Link from "next/link";
import LeaderboardItem from "./LeaderboardItem";
import { ArrowRightCircleIcon } from "@heroicons/react/24/solid";
import { CreatorLeaderboardEntry } from "@/app/actions/dashboard";

export interface LeaderboardProps {
  items?: CreatorLeaderboardEntry[];
  periodLabel?: string;
  seeMoreButton?: boolean;
  seeMoreHref?: string;
  cardWidth?: number;
  emptyMessage?: string;
}

export default function Leaderboard(props: LeaderboardProps) {
  const {
    items = [],
    periodLabel = "All Time",
    seeMoreButton,
    seeMoreHref,
    cardWidth,
    emptyMessage = "No creator donations recorded for this period yet.",
  } = props;

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center xl:justify-start py-6 text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
      {items.slice(0, 3).map((creator, idx) => (
        <LeaderboardItem
          key={creator.id}
          username={creator.username}
          avatar={creator.avatar}
          verified={creator.verified}
          score={creator.total_donations_received}
          rank={idx + 1}
          cardWidth={cardWidth}
          periodLabel={periodLabel}
          donors={creator.top_donors}
        />
      ))}
      {seeMoreButton && seeMoreHref && (
        <div className="flex flex-col justify-center items-center">
          <h2>See more</h2>
          <Link href={seeMoreHref}>
            <ArrowRightCircleIcon className="h-8 w-8" />
          </Link>
        </div>
      )}
    </div>
  );
}
