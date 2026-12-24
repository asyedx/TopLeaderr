"use client";

import React from "react";

export interface MessageBoxProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  disabled?: boolean;
  maxLength?: number;
}

export default function MessageBox({
  value,
  onChange,
  onSubmit,
  disabled = false,
  maxLength = 100,
}: MessageBoxProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit?.();
    }
  };

  return (
    <div className="flex rounded-xl bg-greyscale-100 min-w-0 flex-1 h-10 px-3 items-center">
      <input
        className="w-full focus:outline-none bg-transparent text-neutral-900 placeholder:text-greyscale-200 text-sm min-w-0"
        placeholder="Type your message..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        maxLength={maxLength}
      />
    </div>
  );
}
