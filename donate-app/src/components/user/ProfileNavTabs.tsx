import Link from "next/link";
import { User, HeartHandshake } from "lucide-react";

export interface ProfileNavTabsProps {
  username: string;
  isCreator: boolean;
  activeTab: "profile" | "creator";
}

export default function ProfileNavTabs({
  username,
  isCreator,
  activeTab,
}: ProfileNavTabsProps) {
  if (!isCreator) return null;

  const encoded = encodeURIComponent(username);
  const profileHref = `/user/${encoded}`;
  const creatorHref = `/creator/${encoded}`;

  return (
    <nav
      aria-label="Profile sections"
      className="inline-flex items-center rounded-xl bg-secondary/70 border border-border p-1 gap-1"
    >
      <Link
        href={profileHref}
        aria-current={activeTab === "profile" ? "page" : undefined}
        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
          activeTab === "profile"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <User className="h-4 w-4" />
        Profile
      </Link>
      <Link
        href={creatorHref}
        aria-current={activeTab === "creator" ? "page" : undefined}
        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
          activeTab === "creator"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <HeartHandshake className="h-4 w-4" />
        Support &amp; Livechat
      </Link>
    </nav>
  );
}
