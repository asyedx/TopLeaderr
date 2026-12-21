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
      <Textarea
        placeholder="A little bit about yourself..."
        defaultValue={content}
        readOnly={!editable}
        className="bg-primary border border-textcolorsecondary text-textcolor rounded-md p-3 my-3 w-full"
      />
      {children}
    </div>
  );
}
