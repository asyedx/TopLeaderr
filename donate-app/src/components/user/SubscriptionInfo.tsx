import React, { ReactNode } from "react";

export interface SubscriptionInfoProps {
  subscriptions: string[];
}

export default function SubscriptionInfo(props: SubscriptionInfoProps) {
  const { subscriptions } = props;

  return (
    <div className="flex flex-col">
      <h1 className="text-xl"> Top Subscriptions: </h1>
      {subscriptions.map((subscription) => (
        <div key={subscription}>{subscription}</div>
      ))}
    </div>
  );
}
