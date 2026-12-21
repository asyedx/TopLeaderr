"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CreditCard, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import {
  createStripeOnboardingLink,
  StripeAccountStatus,
} from "@/app/actions/donations";

export interface StripePayoutsCardProps {
  stripeStatus: StripeAccountStatus | null;
}

export default function StripePayoutsCard({
  stripeStatus,
}: StripePayoutsCardProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const searchParams = useSearchParams();

  useEffect(() => {
    const stripeParam = searchParams.get("stripe");
    if (!stripeParam) return;

    if (stripeParam === "return") {
      toast({
        variant: "success",
        title: "Returned from Stripe",
        description: stripeStatus?.payouts_enabled
          ? "Your Stripe payout account is active and ready to receive donations!"
          : "Stripe details submitted. Status will update once verification completes.",
      });
    } else if (stripeParam === "refresh") {
      toast({
        variant: "destructive",
        title: "Stripe onboarding expired",
        description: "Click the button below to resume Stripe payout setup.",
      });
    }

    const url = new URL(window.location.href);
    url.searchParams.delete("stripe");
    window.history.replaceState({}, "", url.toString());
  }, [searchParams, stripeStatus?.payouts_enabled, toast]);

  const handleStartOnboarding = async () => {
    setLoading(true);
    try {
      const result = await createStripeOnboardingLink();
      if (result.url) {
        window.location.href = result.url;
        return;
      }
      toast({
        variant: "destructive",
        title: "Stripe setup failed",
        description: result.error || "Could not start Stripe onboarding.",
      });
    } finally {
      setLoading(false);
    }
  };

  const isReady = Boolean(
    stripeStatus?.connected &&
      stripeStatus?.charges_enabled &&
      stripeStatus?.payouts_enabled
  );
  const isIncomplete = Boolean(stripeStatus?.connected && !isReady);

  return (
    <div className="rounded-xl border border-border bg-secondary/40 p-5 flex flex-col gap-3 w-full max-w-2xl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold">
          <CreditCard className="h-5 w-5" />
          <span>Creator Payouts (Stripe)</span>
        </div>
        {isReady ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-green-500">
            <CheckCircle2 className="h-4 w-4" />
            Active
          </span>
        ) : isIncomplete ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-500">
            <AlertCircle className="h-4 w-4" />
            Incomplete
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">Not connected</span>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        {isReady
          ? "Your Stripe Express account is connected and ready to receive donations and subscriptions."
          : isIncomplete
          ? "Finish your Stripe Express onboarding to enable donations and payouts."
          : "Connect a Stripe Express account to accept donations and monthly subscriptions on your creator portal."}
      </p>

      {!isReady && (
        <Button
          type="button"
          variant="submit"
          disabled={loading}
          onClick={handleStartOnboarding}
        >
          {loading
            ? "Redirecting to Stripe..."
            : isIncomplete
            ? "Continue Stripe Setup"
            : "Set Up Stripe Payouts"}
        </Button>
      )}
    </div>
  );
}
