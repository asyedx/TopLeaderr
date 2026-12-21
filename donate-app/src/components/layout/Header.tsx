import Image from "next/image";
import topleaderLogo from "../../../public/images/topleader-logo.svg";
import Searchbar from "@/components/navigation/Searchbar";
import CoinBalanceButton from "@/components/buttons/CoinBalanceButton";
import Menu from "../navigation/Menu";
import GetCoinsMenuButton from "../buttons/GetCoinsMenuButton";
import { auth } from "@/auth";
import { Button, buttonVariants } from "../ui/button";
import Link from "next/link";
import VerifiedWarning from "../misc/VerifiedWarning";
import { getCurrentUser, getCurrentUserWallet } from "@/app/actions/user";

export default async function Header() {
  const session = await auth();

  let user = null;
  let wallet = null;
  if (session) {
    try {
      [user, wallet] = await Promise.all([
        getCurrentUser(),
        getCurrentUserWallet(),
      ]);
    } catch (e) {
      if (!user) {
        user = null;
      }
    }
  }

  return (
    <header className="flex-col">
      <div className="bg-secondary p-3 flex items-center py-5 gap-1 flex-shrink-0">
        <div className="flex grow justify-center items-center gap-3">
          <div className="flex grow justify-center">
            <Link href="/">
              <Image priority src={topleaderLogo} alt="topleaderLogo" />
            </Link>
          </div>
          <div className="flex grow basis-[70%] justify-start">
            <Searchbar />
          </div>
        </div>
        <div className="flex md:grow justify-end gap-3">
          <Menu>
            {session && <CoinBalanceButton balance={wallet?.coins ?? 0} />}
            <GetCoinsMenuButton />
            {session && (
              <Link
                href="/myprofile"
                className={buttonVariants({ variant: "default" })}
              >
                Account
              </Link>
            )}
            {session && (
              <Link
                href="/logout"
                className={buttonVariants({ variant: "default" })}
              >
                Logout
              </Link>
            )}
            {!session && (
              <Link
                href="/login"
                className={buttonVariants({ variant: "default" })}
              >
                Login
              </Link>
            )}
          </Menu>
        </div>
      </div>
      {session && user && !user.verified && !session.hideVerify && (
        <VerifiedWarning />
      )}
    </header>
  );
}
