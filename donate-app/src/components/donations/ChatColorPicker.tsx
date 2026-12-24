"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateSubscriptionChatColor } from "@/app/actions/donations";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";

const PRESET_COLORS = [
  { label: "Red", value: "#ef4444" },
  { label: "Orange", value: "#f97316" },
  { label: "Amber", value: "#eab308" },
  { label: "Green", value: "#22c55e" },
  { label: "Blue", value: "#3b82f6" },
  { label: "Purple", value: "#a855f7" },
  { label: "Pink", value: "#ec4899" },
];

export interface ChatColorPickerProps {
  subscriptionId: number;
  initialColor?: string;
  creatorUsername?: string;
}

export default function ChatColorPicker({
  subscriptionId,
  initialColor = "",
  creatorUsername,
}: ChatColorPickerProps) {
  const [savedColor, setSavedColor] = useState(initialColor);
  const [selectedColor, setSelectedColor] = useState(initialColor);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const saveColor = async (nextColor: string) => {
    if (saving) return;
    setSaving(true);
    try {
      const res = await updateSubscriptionChatColor(subscriptionId, nextColor);
      if (res.success) {
        const confirmed = res.chat_color ?? nextColor;
        setSavedColor(confirmed);
        setSelectedColor(confirmed);
        toast({
          variant: "success",
          title: confirmed ? "Chat color updated" : "Chat color reset",
          description: creatorUsername
            ? confirmed
              ? `Your chat text color for ${creatorUsername} is now ${confirmed}.`
              : `Your chat text color for ${creatorUsername} has been reset to default.`
            : "Your chat text color preference has been saved.",
        });
        router.refresh();
      } else {
        toast({
          variant: "destructive",
          title: "Could not update chat color",
          description: res.error || "Please try again.",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const hasUnsavedCustom =
    selectedColor !== savedColor && selectedColor.length > 0;

  return (
    <div className="flex flex-col gap-2 pt-3 border-t border-border">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          Chat text color
        </span>
        <span
          className="text-xs font-medium"
          style={selectedColor ? { color: selectedColor } : undefined}
        >
          {selectedColor ? `Sample text (${selectedColor})` : "Default"}
        </span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {PRESET_COLORS.map((preset) => {
          const isSelected =
            selectedColor.toLowerCase() === preset.value.toLowerCase();
          return (
            <button
              key={preset.value}
              type="button"
              disabled={saving}
              onClick={() => {
                setSelectedColor(preset.value);
                void saveColor(preset.value);
              }}
              aria-label={`Set chat color to ${preset.label}`}
              title={preset.label}
              className={`h-6 w-6 rounded-full border transition-transform hover:scale-110 disabled:opacity-50 ${
                isSelected
                  ? "ring-2 ring-foreground ring-offset-2 ring-offset-background border-transparent"
                  : "border-border"
              }`}
              style={{ backgroundColor: preset.value }}
            />
          );
        })}

        <label
          className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer pl-1"
          title="Pick a custom color"
        >
          <input
            type="color"
            value={selectedColor || "#3b82f6"}
            disabled={saving}
            onChange={(e) => setSelectedColor(e.target.value)}
            className="h-6 w-7 cursor-pointer rounded border border-border bg-transparent p-0.5"
            aria-label="Custom chat text color"
          />
          <span>Custom</span>
        </label>

        {hasUnsavedCustom && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="h-7 px-2.5 text-xs"
            disabled={saving}
            onClick={() => void saveColor(selectedColor)}
          >
            {saving ? "Saving..." : "Save"}
          </Button>
        )}

        {savedColor && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-7 px-2 text-xs text-muted-foreground"
            disabled={saving}
            onClick={() => void saveColor("")}
          >
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}
