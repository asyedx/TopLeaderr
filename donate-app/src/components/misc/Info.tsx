"use client";
import { useState } from "react";
import { Button } from "../ui/button";
import { AlertCircle, X } from "lucide-react";
import { useToast } from "../ui/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useSession } from "next-auth/react";

export interface InfoProps {
  title?: string;
  message: string;
}

export default function Info(props: InfoProps) {
  const { title = "Info", message = "default message" } = props;
  const [display, setDisplay] = useState(true);
  return (
    display && (
      <Alert variant="warning" className="w-96 md:w-[650px]">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle> {title} </AlertTitle>
        <AlertDescription>{message}</AlertDescription>
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-1 right-1"
          onClick={() => {
            setDisplay(false);
          }}
        >
          <X className="h-4 w-4" />
        </Button>
      </Alert>
    )
  );
}
