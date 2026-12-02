"use client";

import { Pin } from "lucide-react";
import type { Announcement } from "@/lib/types/announcement";

type Props = {
  items: Announcement[];
};

export default function PinnedMarquee({ items }: Props) {
  if (items.length === 0) return null;

  // Menggunakan karakter • asli (UTF-8)
  const combined = items.map((a) => a.title).join("   •   ");

  return (
    <div className="clay rounded-2xl mb-4 border border-indigo-200/60 bg-indigo-50/50 overflow-hidden">
      <div className="flex items-center">
        {/* Label Kiri */}
        <div className="flex items-center gap-1.5 px-4 py-3 bg-indigo-100/80 border-r border-indigo-200/60 shrink-0">
          <Pin size={14} className="text-indigo-600" />
          <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider">
            Penting
          </span>
        </div>
        {/* Running Text */}
        <div className="marquee-container flex-1 py-3">
          <div className="animate-marquee">
            <span className="text-sm text-indigo-800 font-semibold px-4">
              {combined}
            </span>
            <span className="text-sm text-indigo-800 font-semibold px-4" aria-hidden="true">
              {combined}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}