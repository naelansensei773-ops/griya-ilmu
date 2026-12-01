"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Menu, X, Sparkles } from "lucide-react";
import { SITE, waLink } from "@/lib/config";

const NAV = [
  { label: "Tentang", href: "/#tentang" },
  { label: "Program", href: "/#program" },
  { label: "Keunggulan", href: "/#keunggulan" },
  { label: "Galeri", href: "/galeri" },
  { label: "FAQ", href: "/faq" },
  { label: "Kontak", href: "/#kontak" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled ? "py-2" : "py-3"
      }`}
    >
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 transition-all duration-500 ${
          scrolled ? "clay-strong py-2" : "py-3"
        }`}
      >
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="relative w-10 h-10 rounded-2xl overflow-hidden shadow-[4px_4px_10px_rgba(174,186,214,0.5),-4px_-4px_10px_rgba(255,255,255,0.9)] group-hover:scale-105 transition-transform duration-300">
              <Image src="/logo.png" alt="Logo" fill className="object-cover" />
            </div>
            <span className="font-bold text-lg text-slate-800">{SITE.name}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:text-indigo-600 hover:bg-white/60 transition-all duration-300"
              >
                {item.label}
              </Link>
            ))}

            <div className="flex items-center gap-2 ml-3 pl-3 border-l border-slate-300/50">
              <Link
                href="/daftar"
                className="px-4 py-2 rounded-xl btn-glass text-sm font-medium"
              >
                Daftar Online
              </Link>
              <a
                href={waLink(`Halo ${SITE.name}, saya ingin bertanya.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl btn-primary text-sm flex items-center gap-2"
              >
                <Sparkles size={16} />
                Hubungi Kami
              </a>
            </div>
          </nav>

          <button
            className="md:hidden p-2.5 rounded-2xl clay text-slate-700"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden max-w-7xl mx-auto px-4 mt-2">
          <div className="clay-strong p-5 flex flex-col gap-3">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-slate-600 hover:text-indigo-600 py-1.5"
              >
                {item.label}
              </Link>
            ))}
            <div className="border-t border-slate-300/50 pt-3 flex flex-col gap-2">
              <Link
                href="/daftar"
                onClick={() => setOpen(false)}
                className="px-4 py-2.5 rounded-xl btn-glass text-sm text-center font-medium"
              >
                Daftar Online
              </Link>
              <a
                href={waLink(`Halo ${SITE.name}, saya ingin bertanya.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl btn-primary text-sm text-center flex items-center justify-center gap-2"
              >
                <Sparkles size={16} />
                Hubungi Kami
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}