"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Save, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Status = "hadir" | "izin" | "sakit" | "alfa";
type Session = {
  id: string;
  class_id: string;
  date: string;
  topic: string | null;
  notes: string | null;
};
type ClassRow = { id: string; name: string; subject: string | null };
type Student = { id: string; name: string; grade_level: string | null };

const STATUS_LIST: {
  value: Status;
  label: string;
  color: string;
  activeBg: string;
  activeBorder: string;
}[] = [
  {
    value: "hadir",
    label: "Hadir",
    color: "#10b981",
    activeBg: "rgba(16,185,129,0.2)",
    activeBorder: "rgba(16,185,129,0.5)",
  },
  {
    value: "izin",
    label: "Izin",
    color: "#3b82f6",
    activeBg: "rgba(59,130,246,0.2)",
    activeBorder: "rgba(59,130,246,0.5)",
  },
  {
    value: "sakit",
    label: "Sakit",
    color: "#f59e0b",
    activeBg: "rgba(245,158,11,0.2)",
    activeBorder: "rgba(245,158,11,0.5)",
  },
  {
    value: "alfa",
    label: "Alfa",
    color: "#ef4444",
    activeBg: "rgba(239,68,68,0.2)",
    activeBorder: "rgba(239,68,68,0.5)",
  },
];

export default function SessionAttendancePage() {
  return (
    <Suspense fallback={<AttendanceSkeleton />}>
      <SessionAttendanceContent />
    </Suspense>
  );
}

function SessionAttendanceContent() {
  const params = useParams();
  const sessionId = params.id as string;
  const supabase = createClient();

  const [session, setSession] = useState<Session | null>(null);
  const [klass, setKlass] = useState<ClassRow | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Record<string, Status>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState("");

  async function loadAll() {
    setLoading(true);
    setError("");
    const { data: sessionData, error: sErr } = await supabase
      .from("sessions")
      .select("*")
      .eq("id", sessionId)
      .single();
    if (sErr || !sessionData) {
      setError("Sesi tidak ditemukan.");
      setLoading(false);
      return;
    }
    setSession(sessionData);
    const { data: classData } = await supabase
      .from("classes")
      .select("id, name, subject")
      .eq("id", sessionData.class_id)
      .single();
    setKlass(classData);
    const { data: enrollmentData } = await supabase
      .from("class_students")
      .select("students(id, name, grade_level)")
      .eq("class_id", sessionData.class_id);
    const studentList = ((enrollmentData ?? []) as any[])
      .map((e) => e.students)
      .filter(Boolean) as Student[];
    studentList.sort((a, b) => a.name.localeCompare(b.name));
    setStudents(studentList);
    const { data: attendanceData } = await supabase
      .from("attendance")
      .select("student_id, status")
      .eq("session_id", sessionId);
    const attMap: Record<string, Status> = {};
    (attendanceData ?? []).forEach((a: any) => {
      attMap[a.student_id] = a.status as Status;
    });
    studentList.forEach((s) => {
      if (!attMap[s.id]) attMap[s.id] = "hadir";
    });
    setAttendance(attMap);
    setLoading(false);
  }

  function setStatus(studentId: string, status: Status) {
    setAttendance((prev) => ({ ...prev, [studentId]: status }));
  }

  function setAll(status: Status) {
    const next: Record<string, Status> = {};
    students.forEach((s) => {
      next[s.id] = status;
    });
    setAttendance(next);
  }

  async function saveAttendance() {
    setSaving(true);
    setError("");
    const { error: delErr } = await supabase
      .from("attendance")
      .delete()
      .eq("session_id", sessionId);
    if (delErr) {
      setError(delErr.message);
      toast.error(delErr.message);
      setSaving(false);
      return;
    }
    const rows = students.map((s) => ({
      session_id: sessionId,
      student_id: s.id,
      status: attendance[s.id] ?? "hadir",
    }));
    if (rows.length > 0) {
      const { error: insErr } = await supabase.from("attendance").insert(rows);
      if (insErr) {
        setError(insErr.message);
        toast.error(insErr.message);
        setSaving(false);
        return;
      }
    }
    setSaving(false);
    setSavedAt(new Date());
    toast.success("Absensi tersimpan");
  }

  useEffect(() => {
    if (sessionId) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  if (loading) return <AttendanceSkeleton />;

  if (error && !session) {
    return (
      <div>
        <div className="bg-red-500/10 border border-red-500/30 text-rose-600 p-4 rounded-xl mb-4">
          {error}
        </div>
        <Link href="/admin/classes" className="text-indigo-500 text-sm">
          â† Kembali
        </Link>
      </div>
    );
  }

  if (!session) return null;

  const summary = {
    hadir: students.filter((s) => attendance[s.id] === "hadir").length,
    izin: students.filter((s) => attendance[s.id] === "izin").length,
    sakit: students.filter((s) => attendance[s.id] === "sakit").length,
    alfa: students.filter((s) => attendance[s.id] === "alfa").length,
  };

  return (
    <div>
      <Link
        href={`/admin/classes/${session.class_id}`}
        className="text-sm text-slate-500 hover:text-slate-800 mb-4 inline-flex items-center gap-1.5 transition-colors"
      >
        <ArrowLeft size={16} /> Kembali ke kelas
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Absensi</h1>
        <p className="text-sm text-slate-500">
          {klass?.name} Â·{" "}
          {new Date(session.date).toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
          {session.topic && ` Â· ${session.topic}`}
        </p>
        {session.notes && (
          <p className="text-sm text-slate-500 mt-1 italic">{session.notes}</p>
        )}
      </div>

      {students.length === 0 ? (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-600 rounded-xl p-4">
          Belum ada siswa terdaftar.{" "}
          <Link
            href={`/admin/classes/${session.class_id}`}
            className="font-semibold underline"
          >
            Tambah siswa dulu
          </Link>
          .
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {STATUS_LIST.map((st) => (
              <div
                key={st.value}
                className="glass rounded-2xl p-4"
                style={{ borderColor: st.activeBorder }}
              >
                <div className="text-xs text-slate-500 mb-1">{st.label}</div>
                <div
                  className="text-3xl font-bold"
                  style={{ color: st.color }}
                >
                  {summary[st.value]}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className="text-sm text-slate-500">Tandai semua:</span>
            {STATUS_LIST.map((st) => (
              <button
                key={st.value}
                onClick={() => setAll(st.value)}
                className="text-xs px-3 py-1.5 rounded-full btn-glass"
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="glass rounded-2xl overflow-hidden">
            {students.map((s, idx) => (
              <div
                key={s.id}
                className={`p-4 flex items-center justify-between gap-3 flex-wrap ${
                  idx > 0 ? "border-t border-slate-200/40" : ""
                }`}
              >
                <div>
                  <div className="font-medium text-slate-800">{s.name}</div>
                  {s.grade_level && (
                    <div className="text-xs text-slate-500">
                      {s.grade_level}
                    </div>
                  )}
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {STATUS_LIST.map((st) => {
                    const active = attendance[s.id] === st.value;
                    return (
                      <button
                        key={st.value}
                        onClick={() => setStatus(s.id, st.value)}
                        className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                        style={
                          active
                            ? {
                                backgroundColor: st.activeBg,
                                color: st.color,
                                border: `1px solid ${st.activeBorder}`,
                              }
                            : {
                                backgroundColor: "rgba(255,255,255,0.03)",
                                color: "#94a3b8",
                                border: "1px solid rgba(255,255,255,0.05)",
                              }
                        }
                      >
                        {st.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {error && (
            <div className="mt-4 text-sm text-rose-600 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <div className="sticky bottom-4 mt-6 glass-strong rounded-2xl p-4 shadow-[0_0_40px_rgba(0,0,0,0.4)] flex items-center justify-between gap-3 flex-wrap border border-slate-200/70">
            <div className="text-sm text-slate-500 flex items-center gap-2">
              {savedAt ? (
                <>
                  <CheckCircle2 size={16} className="text-emerald-600" />
                  Tersimpan {savedAt.toLocaleTimeString("id-ID")}
                </>
              ) : (
                "Belum disimpan"
              )}
            </div>
            <button
              onClick={saveAttendance}
              disabled={saving}
              className="px-6 py-2.5 rounded-xl btn-primary flex items-center gap-2"
            >
              <Save size={16} />
              {saving ? "Menyimpan..." : "Simpan Absensi"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function AttendanceSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-4 w-32 bg-slate-100 rounded" />
      <div className="h-8 w-48 bg-slate-100 rounded" />
      <div className="h-4 w-64 bg-slate-100 rounded" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-slate-100/60 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}