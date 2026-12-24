"use server";

import { auth } from "@/auth";
import { fetchApi } from "@/utils/common";
import { cookies } from "next/headers";

export interface LivechatMessage {
  id: number;
  author: number | null;
  author_username?: string;
  author_avatar?: string | null;
  livechat: number;
  content: string;
  likes: number;
  dislikes: number;
  persist: boolean;
  timestamp: string;
}

export async function getLivechatMessages(
  creatorId: number
): Promise<LivechatMessage[]> {
  const session = await auth();
  if (!session) return [];

  const cookieStore = cookies();
  try {
    const res = await fetchApi(`/donation_portal/creator/${creatorId}/chats/`, {
      headers: {
        Authorization: `Bearer ${session.access}`,
        "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
      },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Failed to fetch livechat messages:", error);
    return [];
  }
}

export async function sendLivechatMessage(
  creatorId: number,
  content: string
): Promise<{ message?: LivechatMessage; error?: string }> {
  const session = await auth();
  if (!session) {
    return { error: "Please log in to send messages." };
  }

  const trimmed = content.trim();
  if (!trimmed) {
    return { error: "Message cannot be empty." };
  }

  const cookieStore = cookies();
  try {
    const res = await fetchApi(`/donation_portal/creator/${creatorId}/chats/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access}`,
        "X-CSRFToken": cookieStore.get("csrftoken")?.value as string,
      },
      credentials: "include",
      body: JSON.stringify({ content: trimmed }),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        error: data?.error || data?.detail || "Failed to send message.",
      };
    }

    return { message: data as LivechatMessage };
  } catch (error) {
    console.error("Failed to send livechat message:", error);
    return { error: "Failed to send message." };
  }
}
