"use server";

import { auth } from "@/auth";
import { DEFAULT_LOGOUT_REDIRECT } from "@/routes";
import { fetchApi } from "@/utils/common";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export interface DonationRecord {
  id: number;
  from_account: number;
  from_username?: string;
  to_account: number;
  to_username?: string;
  amount: number;
  from_subscription: boolean;
  timestamp: string;
}

export interface SubscriptionRecord {
  id: number;
  from_account: number;
  from_username?: string;
  to_account: number;
  to_username?: string;
  tier: string;
  chat_color?: string;
}

export async function getMyDonations(): Promise<DonationRecord[]> {
  const session = await auth();
  if (!session) redirect(DEFAULT_LOGOUT_REDIRECT);

  const cookieStore = cookies();
  try {
    const res = await fetchApi("/donation/mydonations/", {
      headers: {
        Authorization: `Bearer ${session.access}`,
        "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
      },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : data.results ?? [];
  } catch (error) {
    console.error("Failed to fetch my donations:", error);
    return [];
  }
}

export async function getMySubscriptions(): Promise<SubscriptionRecord[]> {
  const session = await auth();
  if (!session) redirect(DEFAULT_LOGOUT_REDIRECT);

  const cookieStore = cookies();
  try {
    const res = await fetchApi("/subscription/mysubscriptions/", {
      headers: {
        Authorization: `Bearer ${session.access}`,
        "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
      },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : data.results ?? [];
  } catch (error) {
    console.error("Failed to fetch my subscriptions:", error);
    return [];
  }
}

export interface CreateCheckoutInput {
  toAccount: number;
  amount: number;
  paymentType: "donation" | "subscription" | "gift_subscription";
  tier?: string;
  giftRecipient?: number;
  successUrl: string;
  cancelUrl: string;
}

export async function createDestinationCheckout(
  input: CreateCheckoutInput
): Promise<{ url?: string; error?: string }> {
  const session = await auth();
  if (!session) {
    return { error: "Please log in to donate or subscribe." };
  }

  const cookieStore = cookies();
  try {
    const res = await fetchApi("/accounts/user/stripe/checkout/destination/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access}`,
        "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
      },
      credentials: "include",
      body: JSON.stringify({
        to_account: input.toAccount,
        amount: input.amount,
        payment_type: input.paymentType,
        tier: input.tier ?? "",
        gift_recipient: input.giftRecipient,
        success_url: input.successUrl,
        cancel_url: input.cancelUrl,
      }),
    });

    if (!res.ok) {
      let errorMsg =
        "Unable to start checkout. This creator may not have Stripe payouts set up yet.";
      try {
        const errData = await res.json();
        errorMsg = errData?.error || errData?.detail || errorMsg;
      } catch {
        const text = await res.text();
        if (text) errorMsg = text;
      }
      return { error: errorMsg };
    }

    const data = await res.json();
    if (data?.url) {
      return { url: data.url };
    }
    return { error: "Checkout session did not return a redirect URL." };
  } catch (error) {
    console.error("Failed to create Stripe checkout session:", error);
    return {
      error:
        "Unable to start checkout. This creator may not have Stripe payouts set up yet.",
    };
  }
}

export interface StripeAccountStatus {
  connected: boolean;
  account_id: string | null;
  charges_enabled: boolean;
  payouts_enabled: boolean;
  details_submitted: boolean;
  error?: string;
}

export async function getMyStripeAccountStatus(): Promise<StripeAccountStatus | null> {
  const session = await auth();
  if (!session) return null;

  const cookieStore = cookies();
  try {
    const res = await fetchApi("/accounts/user/stripe/account/", {
      headers: {
        Authorization: `Bearer ${session.access}`,
        "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
      },
      cache: "no-store",
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (error) {
    console.error("Failed to fetch Stripe account status:", error);
  }
  return null;
}

export async function createStripeOnboardingLink(): Promise<{
  url?: string;
  error?: string;
}> {
  const session = await auth();
  if (!session) {
    return { error: "Please log in first." };
  }

  const cookieStore = cookies();
  try {
    const res = await fetchApi("/accounts/user/stripe/create/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access}`,
        "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
      },
      credentials: "include",
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        error: data?.error || data?.detail || "Failed to start Stripe onboarding.",
      };
    }

    if (data?.url) {
      return { url: data.url };
    }
    return { error: "Stripe did not return an onboarding URL." };
  } catch (error) {
    console.error("Failed to create Stripe onboarding link:", error);
    return { error: "Failed to start Stripe onboarding." };
  }
}

export async function verifyCheckoutSession(sessionId: string): Promise<boolean> {
  const session = await auth();
  if (!session || !sessionId) return false;

  const cookieStore = cookies();
  try {
    const res = await fetchApi("/donation/verify-checkout/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access}`,
        "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
      },
      credentials: "include",
      body: JSON.stringify({ session_id: sessionId }),
      cache: "no-store",
    });
    return res.ok;
  } catch (error) {
    console.error("Failed to verify checkout session:", error);
    return false;
  }
}

export async function cancelSubscription(
  subscriptionId: number
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session) {
    return { success: false, error: "Please log in first." };
  }

  const cookieStore = cookies();
  try {
    const res = await fetchApi(`/subscription/${subscriptionId}/unsubscribe/`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${session.access}`,
        "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
      },
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        success: false,
        error: data?.error || data?.detail || "Failed to cancel subscription.",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Failed to cancel subscription:", error);
    return { success: false, error: "Failed to cancel subscription." };
  }
}

export async function updateSubscriptionChatColor(
  subscriptionId: number,
  chatColor: string
): Promise<{ success: boolean; chat_color?: string; error?: string }> {
  const session = await auth();
  if (!session) {
    return { success: false, error: "Please log in first." };
  }

  const cookieStore = cookies();
  try {
    const res = await fetchApi(`/subscription/${subscriptionId}/color/`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access}`,
        "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
      },
      credentials: "include",
      body: JSON.stringify({ chat_color: chatColor }),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        error: data?.error || data?.detail || "Failed to update chat color.",
      };
    }

    return { success: true, chat_color: data?.chat_color ?? chatColor };
  } catch (error) {
    console.error("Failed to update chat color:", error);
    return { success: false, error: "Failed to update chat color." };
  }
}
