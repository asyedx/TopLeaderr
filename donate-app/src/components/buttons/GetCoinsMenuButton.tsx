"use client";
import React, { ReactNode, useState } from "react";
import CoinPurchaseButton from "./base/CoinPurchaseButton";
import { Separator } from "../ui/separator";
import { Button } from "../ui/button";

export default function GetCoinsMenuButton() {
  const [displayedMini, setDisplayedMini] = useState(false);
  function showMiniMenu() {
    console.log(displayedMini);
    if (!displayedMini) {
      document.getElementById("coinPurchaseMenu")?.classList.remove("hidden");
      setDisplayedMini(true);
      return;
    }
    document.getElementById("coinPurchaseMenu")?.classList.add("hidden");
    setDisplayedMini(false);
  }
  return (
    <div>
      <Button
        variant="border"
        id="getCoinsMenuButton"
        onBlur={(event) => {
          console.log(event.relatedTarget);
          if (
            displayedMini &&
            !event.relatedTarget?.closest("#coinPurchaseMenu")
          ) {
            showMiniMenu();
          }
        }}
        onClick={() => {
          showMiniMenu();
        }}
      >
        Get Coins
      </Button>

      <div
        id="coinPurchaseMenu"
        className="hidden absolute -translate-x-64 -translate-y-24 md:-translate-x-24 md:translate-y-2 z-10"
        onBlur={(event) => {
          console.log(event.relatedTarget?.parentElement);
          if (
            displayedMini &&
            !event.relatedTarget?.closest("#coinPurchaseMenu") &&
            event.relatedTarget?.id !== "getCoinsMenuButton"
          ) {
            showMiniMenu();
          }
        }}
      >
        <div className="flex flex-col grow bg-greyscale-300 border border-textcolor rounded-xl items-center justify-center gap-1 h-128 w-64 p-3">
          <h1 className="text-greyscale-200"> Purchase Coins </h1>
          <Separator className="bg-white" />
          <p className="text-greyscale-200">
            {" "}
            Prices are shown in <strong>CAD</strong>{" "}
          </p>
          <Separator className="bg-white" />
          <div className="flex flex-col w-full my-3 gap-1">
            <CoinPurchaseButton coinAmount={100} coinPrice={4.12} />
            <CoinPurchaseButton coinAmount={300} coinPrice={34.12} />
            <CoinPurchaseButton coinAmount={500} coinPrice={99.12} />
            <CoinPurchaseButton
              coinAmount={1500}
              coinPrice={87.12}
              discount={30}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
