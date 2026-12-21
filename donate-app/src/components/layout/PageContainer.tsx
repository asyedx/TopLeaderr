import React from "react";
import { cn } from "@/lib/utils";

export interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <main
      className={cn(
        "flex flex-col grow w-full max-w-[1440px] mx-auto px-6 md:px-10 py-8 gap-6",
        className
      )}
    >
      {children}
    </main>
  );
}

export interface PageTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function PageTitle({ children, className }: PageTitleProps) {
  return (
    <h1
      className={cn(
        "text-4xl md:text-5xl font-semibold tracking-tight",
        className
      )}
    >
      {children}
    </h1>
  );
}
