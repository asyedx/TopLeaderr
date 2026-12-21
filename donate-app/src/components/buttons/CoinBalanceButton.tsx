import Image from "next/image";
import Link from "next/link";
import coinIcon from "../../../public/images/coin-icon.svg";
import { Button } from "../ui/button";

export interface CoinBalanceButtonProps {
  balance?: number;
}

const formatter = Intl.NumberFormat("en", { notation: "compact" });

export default function CoinBalanceButton({
  balance = 0,
}: CoinBalanceButtonProps) {
  return (
    <Button asChild>
      <Link href="/mydonations">
        <p className="mr-1">{formatter.format(balance)}</p>
        <Image priority src={coinIcon} alt="coinIcon" />
      </Link>
    </Button>
  );
}
