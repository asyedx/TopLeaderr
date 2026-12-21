import { notFound, redirect } from "next/navigation";
import { auth } from "../../auth";
import { DEFAULT_LOGOUT_REDIRECT } from "@/routes";
import UpdateUserForm from "@/components/forms/UpdateUserForm";
import { getCurrentUser, getCurrentUserSocialInfo } from "../actions/user";
import { getMyStripeAccountStatus } from "../actions/donations";

export default async function ProfilePage() {
  const session = await auth();

  if (!session) {
    redirect(DEFAULT_LOGOUT_REDIRECT);
  }

  let user = null;
  try {
    user = await getCurrentUser();
  } finally {
    if (!user) {
      throw notFound();
    }
  }

  const [socialInfo, stripeStatus] = await Promise.all([
    getCurrentUserSocialInfo(),
    user.creator ? getMyStripeAccountStatus() : Promise.resolve(null),
  ]);

  return (
    <UpdateUserForm
      user={user}
      socialInfo={socialInfo}
      stripeStatus={stripeStatus}
    />
  );
}
