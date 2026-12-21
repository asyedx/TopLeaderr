import React from "react";
import Image from "next/image";
import popoutIcon from "../../../public/images/popout-icon.svg";
import sendIcon from "../../../public/images/send-icon.svg";
import Link from "next/link";
import MessageBox from "./MessageBox";
import unlockIcon from "../../../public/images/unlock-icon.svg";

export interface LivechatProps {
  viewable?: boolean;
}

export default function Livechat(props: LivechatProps) {
  return (
    <div className="flex flex-col shrink-0 rounded-md border border-textcolorsecondary gap-3 p-5 max-h-96 h-96 w-full md:w-80">
      <div className="flex text-lg font-semibold text-textcolor justify-center">
        Livechat <Image src={popoutIcon} alt="popoutIcon" />{" "}
      </div>
      {props.viewable ? (
        <>
          {" "}
          <div className="flex grow text-lg font-medium text-textcolor">
            <div className="flex flex-col">
              so this is where all the text goessad asda sdas sad asd
            </div>
          </div>
          <div className="flex items-center">
            <MessageBox />{" "}
            <Link href="https://google.com">
              <Image src={sendIcon} alt="sendIcon" />
            </Link>
          </div>{" "}
        </>
      ) : (
        <div className="flex justify-center items-center grow gap-2">
          {" "}
          subscribe to unlock{" "}
          <Image
            src={unlockIcon}
            alt="unlockIcon"
            width={25}
            height={25}
            className="flex-shrink-0"
          />
        </div>
      )}
    </div>
  );
}
