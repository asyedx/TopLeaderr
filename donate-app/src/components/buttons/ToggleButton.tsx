import { ReactElement, useState } from "react";

interface ToggleButtonProps {
  defaultEnabled: boolean;
  text?: string;
  bgIconLeft?: ReactElement<any, any>;
  bgIconRight?: ReactElement<any, any>;
  onClick?: () => void;
}

export default function ToggleButton({
  defaultEnabled,
  text,
  bgIconLeft,
  bgIconRight,
  onClick,
}: ToggleButtonProps) {
  return (
    <div className="relative flex flex-col min-w-fit items-center justify-center my-5">
      <div className="flex">
        <label className="inline-flex relative items-center mr-5 cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={defaultEnabled}
            readOnly
          />
          <div
            onClick={() => {
              onClick && onClick();
            }}
            className="w-11 h-6 border bg-gray-100 border-gray-200 dark:border-gray-700 dark:bg-gray-600 rounded-full peer peer-focus:ring-green-300 peer-checked:after:translate-x-full  peer-checked:border-green-700 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white  after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"
          >
            <span
              className="flex h-full w-full justify-between rounded-full p-1"
              aria-hidden="true"
            >
              {bgIconLeft}
              {bgIconRight}
            </span>
          </div>
          <span className="ml-2 text-sm font-medium text-black dark:text-white">
            {text}
          </span>
        </label>
      </div>
    </div>
  );
}
