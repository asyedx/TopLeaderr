"use server";

import { fetchApi } from "@/utils/common";

export type LeaderboardPeriod = "all_time" | "monthly" | "daily";

export interface TopDonorEntry {
  id: number;
  username: string;
  avatar?: string | null;
  verified?: boolean;
  score: number;
}

export interface CreatorLeaderboardEntry {
  id: number;
  username: string;
  avatar?: string;
  verified?: boolean;
  total_donations_received: number;
  top_donors: TopDonorEntry[];
}

export interface DonorLeaderboardEntry {
  id: number;
  username: string;
  avatar?: string;
  verified?: boolean;
  total_donations_given: number;
}

export async function getLeaderboardCreators(
  period: LeaderboardPeriod
): Promise<CreatorLeaderboardEntry[]> {
  try {
    const res = await fetchApi(`/dashboard/${period}_creators/`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : data.results ?? [];
  } catch (error) {
    console.error(`Failed to fetch ${period} creator leaderboard:`, error);
    return [];
  }
}

export async function getCreatorDonors(
  creatorId: number,
  period: LeaderboardPeriod
): Promise<DonorLeaderboardEntry[]> {
  try {
    const res = await fetchApi(`/dashboard/${creatorId}/${period}_donors/`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : data.results ?? [];
  } catch (error) {
    console.error(`Failed to fetch ${period} creator donors:`, error);
    return [];
  }
}
