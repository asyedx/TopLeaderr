import Link from "next/link";
import { notFound } from "next/navigation";
import Livechat from "@/components/donations/Livechat";
import DonorRank from "@/components/donations/DonorRank";
import LeaderboardCard from "@/components/donations/LeaderboardCard";
import CreatorActions from "@/components/donations/CreatorActions";
import SocialInfo from "@/components/user/SocialInfo";
import ProfileNavTabs from "@/components/user/ProfileNavTabs";
import UsernameDisplay from "@/components/user/UsernameDisplay";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { auth } from "@/auth";
import { getUserByUsername } from "@/app/actions/user";
import {
  DonorLeaderboardEntry,
  getCreatorDonors,
} from "@/app/actions/dashboard";
import { getMySubscriptions } from "@/app/actions/donations";
import { getLivechatMessages } from "@/app/actions/livechat";

function DonorPeriodCard({
  title,
  periodLabel,
  donors,
}: {
  title: string;
  periodLabel: string;
  donors: DonorLeaderboardEntry[];
}) {
  const total = donors.reduce(
    (sum, d) => sum + (d.total_donations_given || 0),
    0
  );
  const formatter = Intl.NumberFormat("en", { notation: "standard" });

  return (
    <LeaderboardCard
      title={title}
      subtitle={formatter.format(total)}
      rank={0}
      periodLabel={periodLabel}
      className="border-blue-500/60"
    >
      {donors.length > 0 ? (
        donors.slice(0, 5).map((donor, idx) => (
          <DonorRank
            key={donor.id}
            rank={idx + 1}
            username={donor.username}
            avatar={donor.avatar}
            verified={donor.verified}
            score={donor.total_donations_given}
          />
        ))
      ) : (
        <p className="text-sm text-muted-foreground text-center py-4">
          No donors yet
        </p>
      )}
    </LeaderboardCard>
  );
}

export default async function CreatorPage({
  params,
}: {
  params: { username: string };
}) {
  let creator: any = null;
  try {
    creator = await getUserByUsername(params.username);
  } catch {
    creator = null;
  }

  if (!creator) {
    notFound();
  }

  const session = await auth();
  const [
    allTimeDonors,
    monthlyDonors,
    dailyDonors,
    subscriptions,
    initialMessages,
  ] = await Promise.all([
    getCreatorDonors(creator.id, "all_time"),
    getCreatorDonors(creator.id, "monthly"),
    getCreatorDonors(creator.id, "daily"),
    session ? getMySubscriptions() : Promise.resolve([]),
    getLivechatMessages(creator.id),
  ]);

  const isOwnPortal = !!session && session.user.id === creator.id;
  const activeSubscription =
    session && !isOwnPortal
      ? subscriptions.find((s) => s.to_account === creator.id) ?? null
      : null;
  const canComment = isOwnPortal || !!activeSubscription;

  return (
    <PageContainer>
      <div className="flex flex-col gap-4">
        <UsernameDisplay user={creator} />
        <ProfileNavTabs
          username={creator.username}
          isCreator={true}
          activeTab="creator"
        />
        {creator.bio && (
          <p className="text-muted-foreground max-w-2xl">{creator.bio}</p>
        )}
        <SocialInfo user={creator} socialInfo={creator.socialinfo} />
      </div>

      <div className="flex flex-col xl:flex-row grow justify-between items-center xl:items-start gap-6">
        <div className="flex flex-col gap-8 flex-1 min-w-0">
          {isOwnPortal ? (
            <div className="rounded-xl border border-border bg-secondary/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                You are viewing your own creator portal.
              </p>
              <Button asChild variant="outline" size="sm">
                <Link href="/myprofile">Manage Profile &amp; Payouts</Link>
              </Button>
            </div>
          ) : (
            <CreatorActions
              creatorId={creator.id}
              creatorUsername={creator.username}
              isLoggedIn={!!session}
              currentTier={activeSubscription?.tier ?? null}
              currentSubscriptionId={activeSubscription?.id ?? null}
            />
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
            <DonorPeriodCard
              title="Top Donors"
              periodLabel="All Time"
              donors={allTimeDonors}
            />
            <DonorPeriodCard
              title="Top Donors"
              periodLabel="Monthly"
              donors={monthlyDonors}
            />
            <DonorPeriodCard
              title="Top Donors"
              periodLabel="Daily"
              donors={dailyDonors}
            />
          </div>
        </div>
        <Livechat
          canComment={canComment}
          creatorId={creator.id}
          initialMessages={initialMessages}
        />
      </div>
    </PageContainer>
  );
}
