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
        scrolled
          ? "glass-strong border-b border-white/10 backdrop-blur-2xl"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative w-9 h-9 rounded-xl overflow-hidden shadow-[0_0_20px_rgba(59,130,246,0.5)] group-hover:shadow-[0_0_30px_rgba(59,130,246,0.8)] transition-all duration-300">
            <Image src="/logo.png" alt="Logo" fill className="object-cover" />
          </div>
          <span className="font-semibold text-lg text-white">{SITE.name}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-slate-300 hover:text-white transition-colors relative group"
            >
              {item.label}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-400 to-cyan-400 group-hover:w-full transition-all duration-300" />
            </Link>
          ))}
          
          <div className="flex items-center gap-3 ml-4">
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
          className="md:hidden p-2 rounded-lg text-white glass"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden glass-strong border-t border-white/10">
          <div className="px-6 py-4 flex flex-col gap-4">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-sm text-slate-300 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/daftar"
              onClick={() => setOpen(false)}
              className="text-sm text-blue-300 font-semibold"
            >
              Daftar Online
            </Link>
            <a
              href={waLink(`Halo ${SITE.name}, saya ingin bertanya.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl btn-primary text-sm text-center flex items-center justify-center gap-2"
            >
              <Sparkles size={16} />
              Hubungi Kami
            </a>
          </div>
        </div>
      )}
    </header>
  );
}