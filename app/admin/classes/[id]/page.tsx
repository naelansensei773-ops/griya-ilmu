"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Users,
  Plus,
  X,
  Calendar,
  ClipboardCheck,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type ClassRow = {
  id: string;
  name: string;
  subject: string | null;
  teacher_id: string | null;
  day_of_week: string | null;
  start_time: string | null;
  end_time: string | null;
  room: string | null;
};
type Student = { id: string; name: string; grade_level: string | null };
type Session = {
  id: string;
  date: string;
  topic: string | null;
  notes: string | null;
  created_at: string;
};

const input = "w-full px-4 py-2.5 rounded-xl glass-input text-sm";

export default function ClassDetailPage() {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ClassDetailContent />
    </Suspense>
  );
}

function ClassDetailContent() {
  const params = useParams();
  const classId = params.id as string;
  const supabase = createClient();

  const [klass, setKlass] = useState<ClassRow | null>(null);
  const [teacherName, setTeacherName] = useState("");
  const [enrolled, setEnrolled] = useState<Student[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedStudent, setSelectedStudent] = useState("");
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [sessionDate, setSessionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [sessionTopic, setSessionTopic] = useState("");
  const [sessionNotes, setSessionNotes] = useState("");
  const [savingSession, setSavingSession] = useState(false);

  async function loadAll() {
    setLoading(true);
    setError("");
    const { data: classData, error: classErr } = await supabase
      .from("classes")
      .select("*")
      .eq("id", classId)
      .single();
    if (classErr || !classData) {
      setError("Kelas tidak ditemukan.");
      setLoading(false);
      return;
    }
    setKlass(classData);
    if (classData.teacher_id) {
      const { data: t } = await supabase
        .from("teachers")
        .select("name")
        .eq("id", classData.teacher_id)
        .single();
      setTeacherName(t?.name ?? "");
    }
    const { data: enrollmentData } = await supabase
      .from("class_students")
      .select("students(id, name, grade_level)")
      .eq("class_id", classId);
    const enrolledList = ((enrollmentData ?? []) as any[])
      .map((e) => e.students)
      .filter(Boolean) as Student[];
    enrolledList.sort((a, b) => a.name.localeCompare(b.name));
    setEnrolled(enrolledList);
    const { data: allData } = await supabase
      .from("students")
      .select("id, name, grade_level")
      .eq("status", "aktif")
      .order("name");
    setAllStudents(allData ?? []);
    const { data: sessData } = await supabase
      .from("sessions")
      .select("*")
      .eq("class_id", classId)
      .order("date", { ascending: false });
    setSessions(sessData ?? []);
    setLoading(false);
  }

  async function enrollStudent() {
    if (!selectedStudent) return;
    const { error } = await supabase
      .from("class_students")
      .insert({ class_id: classId, student_id: selectedStudent });
    if (error) {
      toast.error("Gagal: " + error.message);
      return;
    }
    toast.success("Siswa ditambahkan ke kelas");
    setSelectedStudent("");
    loadAll();
  }

  async function removeStudent(studentId: string, studentName: string) {
    if (!confirm(`Keluarkan "${studentName}" dari kelas ini?`)) return;
    const { error } = await supabase
      .from("class_students")
      .delete()
      .eq("class_id", classId)
      .eq("student_id", studentId);
    if (error) {
      toast.error("Gagal: " + error.message);
      return;
    }
    toast.success("Siswa dikeluarkan");
    loadAll();
  }

  async function createSession(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionDate) return;
    setSavingSession(true);
    const { error } = await supabase.from("sessions").insert({
      class_id: classId,
      date: sessionDate,
      topic: sessionTopic.trim() || null,
      notes: sessionNotes.trim() || null,
    });
    setSavingSession(false);
    if (error) {
      toast.error("Gagal: " + error.message);
      return;
    }
    toast.success("Sesi dibuat");
    setShowSessionForm(false);
    setSessionTopic("");
    setSessionNotes("");
    setSessionDate(new Date().toISOString().slice(0, 10));
    loadAll();
  }

  async function deleteSession(id: string) {
    if (!confirm("Hapus sesi ini? Absensi terkait juga akan terhapus.")) return;
    const { error } = await supabase.from("sessions").delete().eq("id", id);
    if (error) {
      toast.error("Gagal: " + error.message);
      return;
    }
    toast.success("Sesi dihapus");
    loadAll();
  }

  useEffect(() => {
    if (classId) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId]);

  if (loading) {
    return <DetailSkeleton />;
  }

  if (error || !klass) {
    return (
      <div>
        <div className="bg-red-500/10 border border-red-500/30 text-rose-600 p-4 rounded-xl mb-4">
          {error || "Kelas tidak ditemukan"}
        </div>
        <Link href="/admin/classes" className="text-indigo-500 hover:text-indigo-600 text-sm">
          â† Kembali
        </Link>
      </div>
    );
  }

  const availableStudents = allStudents.filter(
    (s) => !enrolled.some((e) => e.id === s.id)
  );

  return (
    <div>
      <Link
        href="/admin/classes"
        className="text-sm text-slate-500 hover:text-slate-800 mb-4 inline-flex items-center gap-1.5 transition-colors"
      >
        <ArrowLeft size={16} /> Kembali ke daftar kelas
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">{klass.name}</h1>
        <p className="text-sm text-slate-500">
          {klass.subject || "Tanpa mapel"} Â· {klass.day_of_week || "-"} Â·{" "}
          {klass.start_time && klass.end_time
            ? `${klass.start_time.slice(0, 5)} â€“ ${klass.end_time.slice(0, 5)}`
            : "-"}{" "}
          Â· {klass.room || "Tanpa ruang"} Â· Pengajar: {teacherName || "-"}
        </p>
      </div>

      {/* Siswa terdaftar */}
      <div className="glass rounded-2xl p-6 mb-6">
        <h2 className="font-semibold mb-4 text-slate-800 flex items-center gap-2">
          <Users size={18} className="text-indigo-500" />
          Siswa Terdaftar ({enrolled.length})
        </h2>

        <div className="flex gap-2 mb-4 flex-wrap">
          <select
            className={`${input} flex-1 min-w-[220px]`}
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
          >
            <option value="">â€” Pilih siswa untuk didaftarkan â€”</option>
            {availableStudents.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
                {s.grade_level ? ` (${s.grade_level})` : ""}
              </option>
            ))}
          </select>
          <button
            onClick={enrollStudent}
            disabled={!selectedStudent}
            className="px-5 py-2.5 rounded-xl btn-primary text-sm flex items-center gap-1.5"
          >
            <Plus size={16} /> Tambah
          </button>
        </div>

        {enrolled.length === 0 ? (
          <p className="text-sm text-slate-500 italic">
            Belum ada siswa terdaftar.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {enrolled.map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-2 bg-blue-500/10 border border-blue-400/30 rounded-full pl-4 pr-1 py-1 text-sm text-indigo-700"
              >
                <span>{s.name}</span>
                <button
                  onClick={() => removeStudent(s.id, s.name)}
                  className="w-6 h-6 rounded-full hover:bg-red-500/30 text-indigo-600 hover:text-red-200 text-xs transition-colors"
                  title="Keluarkan"
                >
                  <X size={14} className="mx-auto" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sesi */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-800 flex items-center gap-2">
            <Calendar size={18} className="text-indigo-500" />
            Sesi Pertemuan ({sessions.length})
          </h2>
          <button
            onClick={() => setShowSessionForm(!showSessionForm)}
            className="text-sm px-4 py-2 rounded-xl btn-primary flex items-center gap-1.5"
          >
            {showSessionForm ? (
              <>Batal</>
            ) : (
              <>
                <Plus size={16} /> Sesi Baru
              </>
            )}
          </button>
        </div>

        {showSessionForm && (
          <form
            onSubmit={createSession}
            className="bg-slate-50 rounded-xl p-4 mb-4 grid gap-3 border border-slate-200/60"
          >
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">
                  Tanggal *
                </label>
                <input
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className={input}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">
                  Topik / Materi
                </label>
                <input
                  value={sessionTopic}
                  onChange={(e) => setSessionTopic(e.target.value)}
                  placeholder="Contoh: Pecahan"
                  className={input}
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">
                Catatan
              </label>
              <textarea
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
                rows={2}
                className={input}
              />
            </div>
            <div>
              <button
                type="submit"
                disabled={savingSession}
                className="px-5 py-2.5 rounded-xl btn-primary text-sm"
              >
                {savingSession ? "Menyimpan..." : "Simpan Sesi"}
              </button>
            </div>
          </form>
        )}

        {sessions.length === 0 ? (
          <p className="text-sm text-slate-500 italic">
            Belum ada sesi. Buat sesi pertama saat kelas dimulai.
          </p>
        ) : (
          <div className="space-y-2">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/60 hover:bg-white/[0.06] transition-colors flex-wrap"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="font-medium text-slate-800">
                      {new Date(s.date).toLocaleDateString("id-ID", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                    {s.topic && (
                      <span className="text-sm text-slate-500">
                        Â· {s.topic}
                      </span>
                    )}
                  </div>
                  {s.notes && (
                    <p className="text-xs text-slate-500 mt-1">{s.notes}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/admin/sessions/${s.id}`}
                    className="text-sm px-4 py-1.5 rounded-lg btn-primary flex items-center gap-1.5"
                  >
                    <ClipboardCheck size={14} /> Absensi
                  </Link>
                  <button
                    onClick={() => deleteSession(s.id)}
                    className="text-rose-600 hover:text-rose-600 p-1.5 transition-colors"
                    title="Hapus sesi"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-4 w-40 bg-slate-100 rounded" />
      <div className="h-8 w-64 bg-slate-100 rounded" />
      <div className="h-4 w-96 bg-slate-100 rounded" />
      <div className="glass rounded-2xl p-6 h-40" />
      <div className="glass rounded-2xl p-6 h-60" />
    </div>
  );
}