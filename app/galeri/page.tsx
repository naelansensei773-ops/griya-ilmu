"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/client";

type GalleryItem = { id: string; title: string; image_url: string };

export default function PublicGalleryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050a14]" />}>
      <GalleryContent />
    </Suspense>
  );
}

function GalleryContent() {
  const supabase = createClient();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("gallery")
        .select("*")
        .order("created_at", { ascending: false });
      setItems(data ?? []);
      setLoading(false);
    }
    load();
  }, [supabase]);

  return (
    <>
      <Navbar />
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px]" />
      </div>

      <main className="pt-32 pb-24 px-6 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <Link href="/" className="text-sm text-slate-400 hover:text-white mb-6 inline-flex items-center gap-1.5 transition-colors">
            <ArrowLeft size={16} /> Kembali ke Beranda
          </Link>

          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-4">
              Galeri <span className="gradient-text">Kegiatan</span>
            </h1>
            <p className="text-slate-400">Momen-momen hangat belajar di Griya Ilmu.</p>
          </div>

          {loading ? (
            <div className="text-center text-slate-500">Memuat foto...</div>
          ) : items.length === 0 ? (
            <div className="text-center text-slate-500">Belum ada foto yang diupload.</div>
          ) : (
            <div className="columns-1 sm:columns-2 md:columns-3 gap-4 space-y-4">
              {items.map((item) => (
                <div key={item.id} className="glass rounded-2xl overflow-hidden break-inside-avoid relative group">
                  <div className="relative w-full" style={{ paddingBottom: "100%" }}>
                    <Image
                      src={item.image_url}
                      alt={item.title || "Kegiatan"}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-10">
                    <p className="text-white font-medium text-sm">{item.title}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}