"use server";

import { auth } from "@/auth";
import { DEFAULT_LOGOUT_REDIRECT } from "@/routes";
import { fetchApi } from "@/utils/common";
import { CheckedState } from "@radix-ui/react-checkbox";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SocialInfoProps } from "@/components/user/SocialInfo";

// Map provider IDs to their respective names
const providerMap = new Map<string, string>([
  ["1", "google"],
  ["2", "facebook"],
  ["3", "twitter"],
  ["4", "instagram"],
  ["5", "discord"],
]);

export async function getCurrentUser() {
  const session = await auth();

  if (!session) {
    console.log("session is invalid");
    redirect(DEFAULT_LOGOUT_REDIRECT);
  }

  const cookieStore = cookies();

  const res = await fetchApi("/dj-rest-auth/user/", {
    headers: {
      Authorization: `Bearer ${session.access}`,
      "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
    },
  });

  if (res.ok) {
    return await res.json();
  }

  throw new Error(res.statusText);
}

export async function getUserById(id: number) {
  const cookieStore = cookies();
  const res = await fetchApi(`/accounts/user/id-fetch/${id}/`, {
    headers: {
      "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
    },
  });

  if (res.ok) {
    return await res.json();
  }

  throw new Error(res.statusText);
}

export async function getUserByUsername(username: string) {
  const cookieStore = cookies();
  const res = await fetchApi(`/accounts/user/username-fetch/${username}/`, {
    headers: {
      "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
    },
  });

  if (res.ok) {
    return await res.json();
  }

  throw new Error(res.statusText);
}

export async function getCurrentUserSocialInfo() {
  const cookieStore = cookies();
  const session = await auth();

  if (!session) {
    console.log("session is invalid");
    redirect(DEFAULT_LOGOUT_REDIRECT);
  }

  const res = await fetchApi("/accounts/socialaccounts/", {
    headers: {
      Authorization: `Bearer ${session.access}`,
      "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
    },
  });

  if (res.ok) {
    const data = await res.json();

    if (data.count > 0) {
      // Map the response to the desired format
      const mappedSocialInfo: SocialInfoProps["socialInfo"] = {};

      data.results.forEach(
        (social: {
          id: number;
          provider: string;
          uid: string;
          last_login: string;
          date_joined: string;
          extra_data: any;
          youtube_display?: boolean;
        }) => {
          const providerKey = providerMap.get(social.provider);
          if (providerKey) {
            //@ts-ignore
            mappedSocialInfo[providerKey] = {
              id: social.id,
              uid: social.uid,
              last_login: social.last_login,
              date_joined: social.date_joined,
              extra_data: social.extra_data,
              youtube_display: social.youtube_display,
            };
          }
        }
      );

      return mappedSocialInfo;
    }
  }

  return null;
}

export async function handleYouTubeDisplayChange(
  checked: CheckedState,
  socialAccountId: string
) {
  const cookieStore = cookies();
  const session = await auth();

  if (!session) {
    console.log("session is invalid");
    redirect(DEFAULT_LOGOUT_REDIRECT);
  }

  try {
    const response = await fetchApi("/accounts/update-youtube-display/", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access}`,
        "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
      },
      credentials: "include",
      body: JSON.stringify({
        social_account_id: socialAccountId,
        youtube_display: checked,
      }),
    });

    if (!response.ok) {
      throw new Error(
        `Failed to update YouTube display: ${response.statusText}`
      );
    }

    console.log("YouTube display updated successfully.");
  } catch (error) {
    console.error("Failed to update YouTube display:", error);
  }
}

export interface WalletData {
  account_id: string | null;
  coins: number;
  coins_received: number;
}

export async function getCurrentUserWallet(): Promise<WalletData | null> {
  const session = await auth();
  if (!session) return null;

  const cookieStore = cookies();
  try {
    const res = await fetchApi("/accounts/user/wallet/", {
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
    console.error("Failed to fetch wallet:", error);
  }
  return null;
}

export interface UserSearchResult {
  id: number;
  username: string;
  avatar: string | null;
  creator: boolean;
  verified: boolean;
}

export async function searchUsers(query: string): Promise<UserSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  try {
    const res = await fetchApi(
      `/accounts/search/?q=${encodeURIComponent(trimmed)}`,
      { cache: "no-store" }
    );
    if (res.ok) {
      return await res.json();
    }
  } catch (error) {
    console.error("Failed to search users:", error);
  }
  return [];
}
