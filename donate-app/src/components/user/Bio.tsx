import React, { ReactNode } from "react";
import { Textarea } from "@/components/ui/textarea";

export interface BioProps extends React.ComponentPropsWithRef<"div"> {
  content: string;
  editable?: boolean;
}

export default function Bio(props: BioProps) {
  const { content, editable, children, className, ...otherProps } = props;

  return (
    <div
      className={`flex flex-col grow items-center md:items-start w-full ${className}`}
      {...otherProps}
    >
      <h1 className="items-center md:items-start"> Bio </h1>
      {editable ? (
        <Textarea
          placeholder="A little bit about yourself..."
          defaultValue={content}
          className="bg-primary border border-textcolorsecondary text-textcolor rounded-md p-3 my-3 w-full"
        />
      ) : (
        <p className="text-textcolor whitespace-pre-wrap break-words my-3 w-full max-w-2xl">
          {content?.trim() ? (
            content
          ) : (
            <span className="text-muted-foreground">No bio yet.</span>
          )}
        </p>
      )}
      {children}
    </div>
  );
}
