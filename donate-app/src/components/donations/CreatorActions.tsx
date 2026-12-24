"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Gift, X } from "lucide-react";
import SubscriptionButton from "@/components/buttons/SubscriptionButton";
import CancelSubscriptionButton from "@/components/buttons/CancelSubscriptionButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/use-toast";
import { createDestinationCheckout } from "@/app/actions/donations";
import { searchUsers, UserSearchResult } from "@/app/actions/user";

export interface CreatorActionsProps {
  creatorId: number;
  creatorUsername: string;
  isLoggedIn: boolean;
  currentTier?: string | null;
  currentSubscriptionId?: number | null;
}

const TIER_AMOUNTS: Record<"bronze" | "silver" | "gold", number> = {
  bronze: 10,
  silver: 50,
  gold: 100,
};

export default function CreatorActions({
  creatorId,
  creatorUsername,
  isLoggedIn,
  currentTier = null,
  currentSubscriptionId = null,
}: CreatorActionsProps) {
  const [loading, setLoading] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customAmount, setCustomAmount] = useState("5");

  // Gift subscription modal state
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [giftTier, setGiftTier] = useState<"bronze" | "silver" | "gold">("bronze");
  const [recipientQuery, setRecipientQuery] = useState("");
  const [recipientResults, setRecipientResults] = useState<UserSearchResult[]>([]);
  const [selectedRecipient, setSelectedRecipient] = useState<UserSearchResult | null>(null);
  const [searchingRecipients, setSearchingRecipients] = useState(false);

  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!showGiftModal) return;
    const trimmed = recipientQuery.trim();
    if (!trimmed) {
      setRecipientResults([]);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearchingRecipients(true);
      const users = await searchUsers(trimmed);
      if (!cancelled) {
        setRecipientResults(users.filter((u) => u.id !== creatorId));
        setSearchingRecipients(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [recipientQuery, showGiftModal, creatorId]);

  const startCheckout = async (
    paymentType: "donation" | "subscription" | "gift_subscription",
    amount: number,
    tier?: string,
    giftRecipient?: number
  ) => {
    if (!isLoggedIn) {
      toast({
        variant: "destructive",
        title: "Sign in required",
        description: "Please sign in to donate or subscribe.",
      });
      router.push("/login");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      toast({
        variant: "destructive",
        title: "Invalid amount",
        description: "Please enter a donation amount greater than 0.",
      });
      return;
    }

    setLoading(true);
    try {
      const origin = window.location.origin;
      const creatorPath = `/creator/${encodeURIComponent(creatorUsername)}`;
      const result = await createDestinationCheckout({
        toAccount: creatorId,
        amount,
        paymentType,
        tier,
        giftRecipient,
        successUrl: `${origin}/mydonations?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${origin}${creatorPath}?checkout=cancelled`,
      });

      if (result.url) {
        window.location.href = result.url;
        return;
      }

      toast({
        variant: "destructive",
        title: "Checkout unavailable",
        description:
          result.error ||
          "This creator hasn't completed Stripe payout setup yet.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenGiftModal = () => {
    if (!isLoggedIn) {
      toast({
        variant: "destructive",
        title: "Sign in required",
        description: "Please sign in to gift a subscription.",
      });
      router.push("/login");
      return;
    }
    setSelectedRecipient(null);
    setRecipientQuery("");
    setRecipientResults([]);
    setGiftTier("bronze");
    setShowGiftModal(true);
  };

  const handleGiftCheckout = async () => {
    if (!selectedRecipient) {
      toast({
        variant: "destructive",
        title: "Recipient required",
        description: "Please select a user to gift the subscription to.",
      });
      return;
    }
    await startCheckout(
      "gift_subscription",
      TIER_AMOUNTS[giftTier],
      giftTier,
      selectedRecipient.id
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col lg:flex-row justify-between lg:justify-start items-center lg:items-end gap-3">
        <div className="flex gap-2 items-end flex-wrap">
          <SubscriptionButton
            tier="gold"
            disabled={loading}
            subscribed={currentTier === "gold"}
            onClick={() => startCheckout("subscription", TIER_AMOUNTS.gold, "gold")}
          />
          <SubscriptionButton
            tier="silver"
            disabled={loading}
            subscribed={currentTier === "silver"}
            onClick={() =>
              startCheckout("subscription", TIER_AMOUNTS.silver, "silver")
            }
          />
          <SubscriptionButton
            tier="bronze"
            disabled={loading}
            subscribed={currentTier === "bronze"}
            onClick={() =>
              startCheckout("subscription", TIER_AMOUNTS.bronze, "bronze")
            }
          />
        </div>
        <div className="flex gap-2 flex-wrap items-center">
          <Button
            type="button"
            variant="border"
            className="border-red-400"
            disabled={loading}
            onClick={() => setShowCustomInput((prev) => !prev)}
          >
            Donate Custom Amount
          </Button>
          <Button
            type="button"
            variant="border"
            className="border-red-400"
            disabled={loading}
            onClick={handleOpenGiftModal}
          >
            Gift A Subscription
          </Button>
          {currentSubscriptionId && (
            <CancelSubscriptionButton
              subscriptionId={currentSubscriptionId}
              creatorUsername={creatorUsername}
              size="default"
            />
          )}
        </div>
      </div>

      {showCustomInput && (
        <div className="flex items-center gap-2 max-w-xs">
          <Input
            type="number"
            min="1"
            step="1"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            placeholder="Amount ($)"
          />
          <Button
            type="button"
            variant="submit"
            disabled={loading}
            onClick={() => startCheckout("donation", parseFloat(customAmount))}
          >
            Donate
          </Button>
        </div>
      )}

      {showGiftModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="bg-background border border-border rounded-xl shadow-xl p-6 flex flex-col gap-4 w-full max-w-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-lg">
                <Gift className="h-5 w-5 text-red-400" />
                <span>Gift a Subscription to {creatorUsername}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowGiftModal(false)}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Choose Tier (1 month)</label>
              <div className="grid grid-cols-3 gap-2">
                {(["bronze", "silver", "gold"] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setGiftTier(tier)}
                    className={`rounded-lg border p-2.5 text-center transition-colors ${
                      giftTier === tier
                        ? "border-primary bg-secondary font-semibold"
                        : "border-border hover:bg-secondary/50"
                    }`}
                  >
                    <div className="capitalize text-sm">{tier}</div>
                    <div className="text-xs text-muted-foreground">
                      ${TIER_AMOUNTS[tier]}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Recipient Username</label>
              {selectedRecipient ? (
                <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/40 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-7 w-7">
                      {selectedRecipient.avatar && (
                        <AvatarImage
                          src={selectedRecipient.avatar}
                          alt={selectedRecipient.username}
                        />
                      )}
                      <AvatarFallback>
                        {selectedRecipient.username.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">
                      {selectedRecipient.username}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRecipient(null);
                      setRecipientQuery("");
                    }}
                    className="text-xs text-muted-foreground hover:text-foreground underline"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <>
                  <Input
                    value={recipientQuery}
                    onChange={(e) => setRecipientQuery(e.target.value)}
                    placeholder="Search for a user..."
                  />
                  {recipientQuery.trim() && (
                    <div className="rounded-lg border border-border max-h-44 overflow-y-auto divide-y divide-border">
                      {searchingRecipients ? (
                        <div className="px-3 py-2 text-xs text-muted-foreground">
                          Searching...
                        </div>
                      ) : recipientResults.length === 0 ? (
                        <div className="px-3 py-2 text-xs text-muted-foreground">
                          No matching users found
                        </div>
                      ) : (
                        recipientResults.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => setSelectedRecipient(u)}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-secondary/60 transition-colors"
                          >
                            <Avatar className="h-6 w-6">
                              {u.avatar && (
                                <AvatarImage src={u.avatar} alt={u.username} />
                              )}
                              <AvatarFallback>
                                {u.username.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm">{u.username}</span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowGiftModal(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="submit"
                disabled={loading || !selectedRecipient}
                onClick={handleGiftCheckout}
              >
                {loading
                  ? "Redirecting..."
                  : `Gift ${giftTier.charAt(0).toUpperCase() + giftTier.slice(1)} ($${TIER_AMOUNTS[giftTier]})`}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
