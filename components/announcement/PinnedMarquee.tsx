"use client";

import { Pin } from "lucide-react";
import type { Announcement } from "@/lib/types/announcement";

type Props = {
  items: Announcement[];
};

export default function PinnedMarquee({ items }: Props) {
  if (items.length === 0) return null;

  const combined = items.map((a) => a.title).join("   â€¢   ");

  return (
    <div className="glass-strong rounded-2xl mb-4 border border-amber-500/30 bg-amber-500/[0.05] overflow-hidden">
      <div className="flex items-center">
        <div className="flex items-center gap-1.5 px-4 py-3 bg-amber-500/15 border-r border-amber-500/30 shrink-0">
          <Pin size={14} className="text-amber-600" />
          <span className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider">
            Penting
          </span>
        </div>
        <div className="marquee-container flex-1 py-3">
          <div className="animate-marquee">
            <span className="text-sm text-amber-100 font-medium px-4">
              {combined}
            </span>
            <span className="text-sm text-amber-100 font-medium px-4" aria-hidden="true">
              {combined}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}