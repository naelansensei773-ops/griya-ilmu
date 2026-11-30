"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Send, Loader2, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [studentName, setStudentName] = useState("");
  const [gradeLevel, setGradeLevel] = useState("SD/MI");
  const [parentName, setParentName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from("registrations").insert({
      student_name: studentName,
      grade_level: gradeLevel,
      parent_name: parentName,
      phone,
      address,
      notes,
    });

    setLoading(false);

    if (error) {
      toast.error("Gagal mengirim pendaftaran: " + error.message);
      return;
    }

    setSuccess(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const inputClass = "w-full px-4 py-3 rounded-xl glass-input text-sm";

  return (
    <>
      <Navbar />
      
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      <main className="pt-32 pb-24 px-6 min-h-screen">
        <div className="max-w-2xl mx-auto">
          <Link
            href="/"
            className="text-sm text-slate-400 hover:text-white mb-6 inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft size={16} /> Kembali ke Beranda
          </Link>

          {success ? (
            <div className="glass-strong rounded-3xl p-10 text-center animate-fade-in-up">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={40} className="text-emerald-400" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-3">
                Pendaftaran Berhasil!
              </h1>
              <p className="text-slate-400 mb-8 leading-relaxed">
                Terima kasih Bapak/Ibu <strong>{parentName}</strong>. Data pendaftaran untuk{" "}
                <strong>{studentName}</strong> sudah kami terima. Admin kami akan segera menghubungi Anda melalui WhatsApp di nomor{" "}
                <strong>{phone}</strong>.
              </p>
              <Link
                href="/"
                className="inline-block px-6 py-3 rounded-xl btn-primary font-medium"
              >
                Kembali ke Beranda
              </Link>
            </div>
          ) : (
            <div className="glass-strong rounded-3xl p-8 animate-fade-in-up">
              <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-white mb-2">
                  Formulir Pendaftaran
                </h1>
                <p className="text-sm text-slate-400">
                  Isi data di bawah ini. Admin akan menghubungi Anda untuk
                  proses selanjutnya.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-blue-300 mb-1.5 block uppercase tracking-wider">
                      Nama Anak *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="Nama lengkap anak"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-blue-300 mb-1.5 block uppercase tracking-wider">
                      Jenjang *
                    </label>
                    <select
                      value={gradeLevel}
                      onChange={(e) => setGradeLevel(e.target.value)}
                      className={inputClass}
                    >
                      <option value="SD/MI">SD/MI</option>
                      <option value="SMP/MTs">SMP/MTs</option>
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-blue-300 mb-1.5 block uppercase tracking-wider">
                      Nama Orang Tua *
                    </label>
                    <input
                      type="text"
                      required
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      placeholder="Nama Bapak/Ibu"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-blue-300 mb-1.5 block uppercase tracking-wider">
                      No. WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0812xxxxxx"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-blue-300 mb-1.5 block uppercase tracking-wider">
                    Alamat
                  </label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Alamat lengkap (opsional)"
                    rows={2}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-xs text-blue-300 mb-1.5 block uppercase tracking-wider">
                    Catatan Tambahan
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Mata pelajaran yang ingin difokuskan, jadwal, dll (opsional)"
                    rows={2}
                    className={inputClass}
                  />
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl btn-primary font-semibold flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Mengirim...
                      </>
                    ) : (
                      <>
                        <Send size={18} />
                        Kirim Pendaftaran
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </>
  );
}