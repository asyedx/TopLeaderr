import Link from "next/link";
import { auth } from "@/auth";
import { DEFAULT_LOGOUT_REDIRECT } from "@/routes";
import { redirect } from "next/navigation";
import {
  getMyDonations,
  getMySubscriptions,
  verifyCheckoutSession,
} from "@/app/actions/donations";
import { getCurrentUserWallet } from "@/app/actions/user";
import { PageContainer, PageTitle } from "@/components/layout/PageContainer";
import CancelSubscriptionButton from "@/components/buttons/CancelSubscriptionButton";
import ChatColorPicker from "@/components/donations/ChatColorPicker";

const currencyFormatter = Intl.NumberFormat("en", {
  maximumFractionDigits: 2,
});

export default async function DonationsPage({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const session = await auth();

  if (!session) {
    redirect(DEFAULT_LOGOUT_REDIRECT);
  }

  const sessionId =
    typeof searchParams?.session_id === "string"
      ? searchParams.session_id
      : undefined;
  if (sessionId) {
    await verifyCheckoutSession(sessionId);
  }

  const [donations, subscriptions, wallet] = await Promise.all([
    getMyDonations(),
    getMySubscriptions(),
    getCurrentUserWallet(),
  ]);

  const totalDonated = donations.reduce((sum, d) => sum + (d.amount || 0), 0);

  return (
    <PageContainer className="gap-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
        <PageTitle>My Donations</PageTitle>
        <p className="text-muted-foreground">@{session.user.username}</p>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-secondary/40 p-5">
          <p className="text-sm text-muted-foreground">Wallet Coins</p>
          <p className="text-3xl font-bold mt-1">
            {currencyFormatter.format(wallet?.coins ?? 0)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-secondary/40 p-5">
          <p className="text-sm text-muted-foreground">Total Donated</p>
          <p className="text-3xl font-bold mt-1">
            {currencyFormatter.format(totalDonated)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-secondary/40 p-5">
          <p className="text-sm text-muted-foreground">Active Subscriptions</p>
          <p className="text-3xl font-bold mt-1">{subscriptions.length}</p>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">Donation History</h2>
        {donations.length === 0 ? (
          <div className="rounded-xl border border-border p-6 text-muted-foreground">
            You haven&apos;t made any donations yet. Browse creators on the{" "}
            <Link href="/" className="underline text-foreground">
              home leaderboard
            </Link>{" "}
            to support someone!
          </div>
        ) : (
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/60 text-muted-foreground">
                <tr>
                  <th className="py-3 px-4">Creator</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {donations.map((donation) => {
                  const recipient =
                    donation.to_username || `User #${donation.to_account}`;
                  return (
                    <tr key={donation.id}>
                      <td className="py-3 px-4 font-medium">
                        {donation.to_username ? (
                          <Link
                            href={`/creator/${encodeURIComponent(
                              donation.to_username
                            )}`}
                            className="hover:underline"
                          >
                            {recipient}
                          </Link>
                        ) : (
                          recipient
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {currencyFormatter.format(donation.amount)}
                      </td>
                      <td className="py-3 px-4">
                        {donation.from_subscription
                          ? "Subscription"
                          : "One-time"}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {donation.timestamp
                          ? new Date(donation.timestamp).toLocaleDateString()
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">Active Subscriptions</h2>
        {subscriptions.length === 0 ? (
          <div className="rounded-xl border border-border p-6 text-muted-foreground">
            No active subscriptions yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {subscriptions.map((sub) => {
              const creatorName =
                sub.to_username || `Creator #${sub.to_account}`;
              return (
                <div
                  key={sub.id}
                  className="rounded-xl border border-border p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">
                        {sub.to_username ? (
                          <Link
                            href={`/creator/${encodeURIComponent(
                              sub.to_username
                            )}`}
                            className="hover:underline"
                          >
                            {creatorName}
                          </Link>
                        ) : (
                          creatorName
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {sub.tier} tier
                      </p>
                    </div>
                    <CancelSubscriptionButton
                      subscriptionId={sub.id}
                      creatorUsername={creatorName}
                    />
                  </div>
                  <ChatColorPicker
                    subscriptionId={sub.id}
                    initialColor={sub.chat_color || ""}
                    creatorUsername={creatorName}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>
    </PageContainer>
  );
}
