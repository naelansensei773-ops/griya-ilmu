"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/client";
import { SITE } from "@/lib/config";
import { ImageIcon } from "lucide-react";

type Gallery = {
  id: string;
  title: string;
  image_url: string;
  created_at: string;
};

export default function GaleriPage() {
  const [items, setItems] = useState<Gallery[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("gallery")
        .select("*")
        .order("created_at", { ascending: false });
      setItems(data ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <>
      <Navbar />
      <main className="pt-32 pb-24 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-slate-800 mb-3">
            Galeri <span className="gradient-text">{SITE.name}</span>
          </h1>
          <p className="text-slate-600">Momen belajar dan kegiatan di bimbel kami.</p>
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-500">Memuat galeri...</div>
        ) : items.length === 0 ? (
          <div className="clay p-10 text-center text-slate-500">
            <ImageIcon size={36} className="mx-auto mb-3 opacity-40" />
            <p>Belum ada foto di galeri.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            {items.map((g) => (
              <div key={g.id} className="clay p-3 hover:-translate-y-1 transition-transform duration-300">
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden shadow-inner">
                  <Image
                    src={g.image_url}
                    alt={g.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-700 text-center">{g.title}</p>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}