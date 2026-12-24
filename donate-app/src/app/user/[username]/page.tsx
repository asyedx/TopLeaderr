import Link from "next/link";
import { auth } from "@/auth";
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

  const session = await auth();
  const isOwnProfile = Boolean(
    session?.user &&
      ((session.user.id && user.id && Number(session.user.id) === Number(user.id)) ||
        (session.user.username &&
          user.username &&
          session.user.username.toLowerCase() === user.username.toLowerCase()))
  );

  return (
    <PageContainer>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <UsernameDisplay user={user} />
          {isOwnProfile && (
            <Button asChild variant="outline" size="sm">
              <Link href="/myprofile">Edit Profile</Link>
            </Button>
          )}
        </div>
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
