import Link from "next/link";
import ReportButton from "@/components/buttons/ReportButton";
import Bio from "@/components/user/Bio";
import SocialInfo from "@/components/user/SocialInfo";
import ProfileNavTabs from "@/components/user/ProfileNavTabs";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { getUserByUsername } from "@/app/actions/user";
import { notFound } from "next/navigation";
import UsernameDisplay from "@/components/user/UsernameDisplay";

export default async function UserPage({
  params,
}: {
  params: { username: string };
}) {
  let user: any = null;
  try {
    user = await getUserByUsername(params.username);
  } catch {
    user = null;
  }
  if (!user) {
    notFound();
  }

  return (
    <PageContainer>
      <div className="flex flex-col gap-4">
        <UsernameDisplay user={user} />
        <ProfileNavTabs
          username={user.username}
          isCreator={Boolean(user.creator)}
          activeTab="profile"
        />
      </div>
      <Bio content={user.bio} className="items-start">
        <SocialInfo user={user} socialInfo={user.socialinfo} />
        <div className="flex items-center gap-3 flex-wrap">
          {user.creator && (
            <Button asChild variant="submit">
              <Link href={`/creator/${encodeURIComponent(user.username)}`}>
                Support / Donate &rarr;
              </Link>
            </Button>
          )}
          <ReportButton />
        </div>
      </Bio>
    </PageContainer>
  );
}
