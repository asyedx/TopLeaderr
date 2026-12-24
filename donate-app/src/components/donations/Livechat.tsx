"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import popoutIcon from "../../../public/images/popout-icon.svg";
import sendIcon from "../../../public/images/send-icon.svg";
import unlockIcon from "../../../public/images/unlock-icon.svg";
import MessageBox from "./MessageBox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/use-toast";
import {
  getLivechatMessages,
  LivechatMessage,
  sendLivechatMessage,
} from "@/app/actions/livechat";

export interface LivechatProps {
  viewable?: boolean;
  creatorId?: number;
  initialMessages?: LivechatMessage[];
}

export default function Livechat({
  viewable = false,
  creatorId,
  initialMessages = [],
}: LivechatProps) {
  const [messages, setMessages] = useState<LivechatMessage[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    if (!viewable || !creatorId) return;

    let cancelled = false;
    const poll = async () => {
      const latest = await getLivechatMessages(creatorId);
      if (!cancelled) {
        setMessages(latest);
      }
    };

    const interval = setInterval(poll, 4000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [viewable, creatorId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = async () => {
    if (!creatorId || !draft.trim() || sending) return;
    setSending(true);
    try {
      const res = await sendLivechatMessage(creatorId, draft);
      if (res.message) {
        setMessages((prev) => [...prev, res.message!]);
        setDraft("");
      } else if (res.error) {
        toast({
          variant: "destructive",
          title: "Could not send message",
          description: res.error,
        });
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col shrink-0 rounded-xl border border-border bg-secondary/20 gap-3 p-4 h-[28rem] w-full md:w-80">
      <div className="flex items-center justify-center gap-2 text-lg font-semibold border-b border-border pb-2">
        <span>Livechat</span>
        <Image src={popoutIcon} alt="popoutIcon" />
      </div>

      {viewable ? (
        <>
          <div className="flex flex-col gap-2.5 grow overflow-y-auto pr-1 min-h-0">
            {messages.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center my-auto">
                No messages yet. Say hello!
              </p>
            ) : (
              messages.map((msg) => {
                const authorName = msg.author_username || "User";
                const isCreatorAuthor =
                  creatorId !== undefined && msg.author === creatorId;
                return (
                  <div key={msg.id} className="flex items-start gap-2 text-sm">
                    <Avatar className="h-6 w-6 shrink-0 mt-0.5">
                      {msg.author_avatar && (
                        <AvatarImage src={msg.author_avatar} alt={authorName} />
                      )}
                      <AvatarFallback className="text-[10px]">
                        {authorName.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-xs truncate">
                          {authorName}
                        </span>
                        {isCreatorAuthor && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-primary/15 text-primary font-medium">
                            Creator
                          </span>
                        )}
                      </div>
                      <p className="text-sm break-words leading-snug">
                        {msg.content}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-border">
            <MessageBox
              value={draft}
              onChange={setDraft}
              onSubmit={handleSend}
              disabled={sending}
              maxLength={100}
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={sending || !draft.trim()}
              aria-label="Send message"
              className="p-2 rounded-lg hover:bg-secondary disabled:opacity-40 transition-opacity shrink-0"
            >
              <Image src={sendIcon} alt="sendIcon" width={20} height={20} />
            </button>
          </div>
        </>
      ) : (
        <div className="flex justify-center items-center grow gap-2 text-sm text-muted-foreground">
          <span>Subscribe to unlock</span>
          <Image
            src={unlockIcon}
            alt="unlockIcon"
            width={22}
            height={22}
            className="flex-shrink-0"
          />
        </div>
      )}
    </div>
  );
}
