import React from "react";
import { Button } from "../ui/button";

export interface SubscriptionButtonProps {
  tier: "gold" | "silver" | "bronze" | string;
  onClick?: () => void;
  disabled?: boolean;
  subscribed?: boolean;
}

export default function SubscriptionButton(props: SubscriptionButtonProps) {
  const { tier, onClick, disabled, subscribed = false } = props;

  if (tier === "gold") {
    return (
      <div className="flex flex-col justify-center items-center">
        <p className="text-lg text-yellow-300 font-semibold">Gold</p>
        <Button
          type="button"
          variant="border"
          className="border-yellow-300"
          onClick={onClick}
          disabled={disabled || subscribed}
        >
          {subscribed ? "Already Subscribed" : "$100 / Month"}
        </Button>
      </div>
    );
  }
  if (tier === "silver") {
    return (
      <div className="flex flex-col justify-center items-center">
        <p className="text-lg text-gray-500 font-semibold">Silver</p>
        <Button
          type="button"
          variant="border"
          className="border-gray-500"
          onClick={onClick}
          disabled={disabled || subscribed}
        >
          {subscribed ? "Already Subscribed" : "$50 / Month"}
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col justify-center items-center">
      <p className="text-lg text-orange-400 font-semibold">Bronze</p>
      <Button
        type="button"
        variant="border"
        className="border-orange-400"
        onClick={onClick}
        disabled={disabled || subscribed}
      >
        {subscribed ? "Already Subscribed" : "$10 / Month"}
      </Button>
    </div>
  );
}
