"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Upload, Trash2, Loader2, Image as ImageIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type GalleryItem = {
  id: string;
  title: string | null;
  image_url: string;
  created_at: string;
};

export default function AdminGalleryPage() {
  return (
    <Suspense fallback={<div className="p-6 text-slate-500">Memuat...</div>}>
      <GalleryContent />
    </Suspense>
  );
}

function GalleryContent() {
  const supabase = createClient();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");

  async function loadData() {
    setLoading(true);
    const { data, error } = await supabase
      .from("gallery")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    else setItems(data ?? []);
    setLoading(false);
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

    // 1. Upload ke Storage
    const { error: uploadError } = await supabase.storage
      .from("gallery")
      .upload(fileName, file);

    if (uploadError) {
      toast.error("Gagal upload: " + uploadError.message);
      setUploading(false);
      return;
    }

    // 2. Ambil URL Publik
    const { data: urlData } = supabase.storage.from("gallery").getPublicUrl(fileName);

    // 3. Simpan ke Database
    const { error: dbError } = await supabase.from("gallery").insert({
      title: title || "Kegiatan Griya Ilmu",
      image_url: urlData.publicUrl,
    });

    setUploading(false);
    setTitle("");
    if (dbError) toast.error("Gagal simpan ke database: " + dbError.message);
    else {
      toast.success("Foto berhasil diupload");
      loadData();
    }
  }

  async function handleDelete(id: string, url: string) {
    if (!confirm("Hapus foto ini?")) return;
    
    // Hapus dari Storage
    const fileName = url.split("/").pop();
    if (fileName) {
      await supabase.storage.from("gallery").remove([fileName]);
    }

    // Hapus dari Database
    const { error } = await supabase.from("gallery").delete().eq("id", id);
    if (error) return toast.error(error.message);
    
    toast.success("Foto dihapus");
    loadData();
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-1">Galeri Kegiatan</h1>
        <p className="text-slate-500 text-sm">Kelola foto yang tampil di website publik</p>
      </div>

      <div className="glass rounded-2xl p-6 mb-6">
        <h2 className="font-semibold mb-4 text-slate-800">Upload Foto Baru</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Judul foto (opsional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl glass-input text-sm"
          />
          <label className="px-5 py-2.5 rounded-xl btn-primary text-sm font-medium flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
            {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            {uploading ? "Mengupload..." : "Pilih & Upload"}
            <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        </div>
      </div>

      {loading ? (
        <div className="text-center p-10 text-slate-500">Memuat galeri...</div>
      ) : items.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-slate-500">
          <ImageIcon size={40} className="mx-auto mb-3 opacity-50" />
          Belum ada foto. Upload foto pertama Anda!
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <div key={item.id} className="glass rounded-2xl overflow-hidden group relative aspect-square">
              <Image src={item.image_url} alt={item.title || "Galeri"} fill className="object-cover" />
              <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4">
                <p className="text-slate-800 text-sm font-medium line-clamp-2">{item.title}</p>
                <button
                  onClick={() => handleDelete(item.id, item.image_url)}
                  className="self-end bg-red-500/80 hover:bg-red-500 text-slate-800 p-2 rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}