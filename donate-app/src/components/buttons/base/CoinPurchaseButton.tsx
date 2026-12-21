import Image from "next/image";
import coinIcon from "../../../../public/images/coin-icon.svg";
import { Button, ButtonProps } from "@/components/ui/button";

export interface CoinPurchaseButtonProps extends ButtonProps {
  coinAmount: number;
  coinPrice: number;
  currency?: string;
  discount?: number;
}

export default function CoinPurchaseButton(props: CoinPurchaseButtonProps) {
  const { coinAmount, coinPrice, currency, discount } = props;
  return (
    <Button variant="coinPurchase" className="py-8">
      <div className="flex items-center">
        <p className="mr-1"> {coinAmount}</p>
        <Image priority src={coinIcon} alt="coinIcon" />
      </div>
      <div className="flex flex-col">
        <div className="rounded-md px-2 py-1 text-greyscale-400 bg-btnactionsecondary">
          {`${currency ? currency : "CA"} \$${coinPrice}`}
        </div>
        {discount && (
          <div className="text-[#838383]"> {discount}% discount</div>
        )}
      </div>
    </Button>
  );
}
