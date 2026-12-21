import DarkmodeToggle from "@/components/buttons/DarkmodeToggle";
import Leaderboard from "@/components/donations/Leaderboard";
import { PageContainer } from "@/components/layout/PageContainer";
import { getLeaderboardCreators } from "@/app/actions/dashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [allTimeCreators, monthlyCreators, dailyCreators] = await Promise.all([
    getLeaderboardCreators("all_time"),
    getLeaderboardCreators("monthly"),
    getLeaderboardCreators("daily"),
  ]);

  return (
    <PageContainer>
      <h2 className="text-3xl font-semibold text-center xl:text-start">
        Top Accounts All Time
      </h2>
      <Leaderboard items={allTimeCreators} periodLabel="All Time" />
      <h2 className="text-3xl font-semibold text-center xl:text-start">
        Top Accounts Monthly
      </h2>
      <Leaderboard items={monthlyCreators} periodLabel="Monthly" />
      <h2 className="text-3xl font-semibold text-center xl:text-start">
        Top Accounts Daily
      </h2>
      <Leaderboard items={dailyCreators} periodLabel="Daily" />
      <DarkmodeToggle />
    </PageContainer>
  );
}
