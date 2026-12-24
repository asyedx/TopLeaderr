"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { cancelSubscription } from "@/app/actions/donations";

export interface CancelSubscriptionButtonProps {
  subscriptionId: number;
  creatorUsername?: string;
  size?: "default" | "sm" | "lg" | "icon";
}

export default function CancelSubscriptionButton({
  subscriptionId,
  creatorUsername,
  size = "sm",
}: CancelSubscriptionButtonProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const handleCancel = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const result = await cancelSubscription(subscriptionId);
      if (result.success) {
        toast({
          variant: "success",
          title: "Subscription cancelled",
          description: creatorUsername
            ? `Your subscription to ${creatorUsername} has been cancelled.`
            : "Your subscription has been cancelled.",
        });
        router.refresh();
      } else {
        toast({
          variant: "destructive",
          title: "Could not cancel subscription",
          description: result.error || "Please try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="destructive"
      size={size}
      disabled={loading}
      onClick={handleCancel}
    >
      {loading ? "Cancelling..." : "Cancel Subscription"}
    </Button>
  );
}
