"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Download,
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type ParsedRow = {
  rowNum: number;
  name: string;
  grade_level: string;
  phone: string;
  parent_name: string;
  parent_phone: string;
  status: string;
  valid: boolean;
  warning: string;
  error: string;
};

export default function ImportStudentsPage() {
  const supabase = createClient();
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [importing, setImporting] = useState(false);
  const [importedCount, setImportedCount] = useState<number | null>(null);
  const [existingNames, setExistingNames] = useState<Set<string>>(new Set());

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("students").select("name");
      setExistingNames(
        new Set((data ?? []).map((s: any) => s.name.toLowerCase().trim()))
      );
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function downloadTemplate() {
    try {
      const XLSX = await import("xlsx");
      const data = [
        {
          Nama: "Ahmad Fauzi",
          Kelas: "5A",
          "Telepon Siswa": "08123456789",
          "Nama Orang Tua": "Bapak Fauzi",
          "WA Orang Tua": "08123456789",
          Status: "aktif",
        },
        {
          Nama: "Siti Aminah",
          Kelas: "6B",
          "Telepon Siswa": "",
          "Nama Orang Tua": "Ibu Aminah",
          "WA Orang Tua": "08987654321",
          Status: "aktif",
        },
      ];
      const ws = XLSX.utils.json_to_sheet(data);
      ws["!cols"] = [
        { wch: 25 },
        { wch: 10 },
        { wch: 18 },
        { wch: 25 },
        { wch: 18 },
        { wch: 12 },
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Siswa");
      XLSX.writeFile(wb, "Template-Import-Siswa.xlsx");
      toast.success("Template berhasil diunduh");
    } catch (err) {
      toast.error("Gagal mengunduh template: " + (err as Error).message);
    }
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setImportedCount(null);

    try {
      const XLSX = await import("xlsx");
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);

      if (json.length === 0) {
        toast.error("File kosong atau format tidak sesuai.");
        setRows([]);
        return;
      }

      const parsed: ParsedRow[] = json.map((r, idx) => {
        const name = String(r["Nama"] ?? "").trim();
        const grade = String(r["Kelas"] ?? "").trim();
        const phone = String(r["Telepon Siswa"] ?? "").trim();
        const parentName = String(r["Nama Orang Tua"] ?? "").trim();
        const parentPhone = String(r["WA Orang Tua"] ?? "").trim();
        const statusRaw = String(r["Status"] ?? "aktif")
          .toLowerCase()
          .trim();
        const status = statusRaw === "nonaktif" ? "nonaktif" : "aktif";

        let error = "";
        let warning = "";
        if (!name) {
          error = "Nama kosong";
        } else if (existingNames.has(name.toLowerCase())) {
          warning = "Nama sudah ada di database";
        }

        return {
          rowNum: idx + 2,
          name,
          grade_level: grade,
          phone,
          parent_name: parentName,
          parent_phone: parentPhone,
          status,
          valid: !error,
          warning,
          error,
        };
      });

      setRows(parsed);
      const valid = parsed.filter((r) => r.valid).length;
      toast.success(
        `Terbaca ${parsed.length} baris Â· ${valid} valid, ${
          parsed.length - valid
        } error`
      );
    } catch (err) {
      toast.error("Gagal membaca file: " + (err as Error).message);
      setRows([]);
    }
  }

  async function doImport() {
    const validRows = rows.filter((r) => r.valid);
    if (validRows.length === 0) {
      toast.error("Tidak ada baris valid untuk diimpor.");
      return;
    }

    setImporting(true);
    const payload = validRows.map((r) => ({
      name: r.name,
      grade_level: r.grade_level || null,
      phone: r.phone || null,
      parent_name: r.parent_name || null,
      parent_phone: r.parent_phone || null,
      status: r.status,
    }));

    const { error } = await supabase.from("students").insert(payload);
    setImporting(false);

    if (error) {
      toast.error("Gagal import: " + error.message);
      return;
    }

    toast.success(`Berhasil import ${validRows.length} siswa`);
    setImportedCount(validRows.length);
    setRows([]);
    setFileName("");
  }

  function reset() {
    setRows([]);
    setFileName("");
    setImportedCount(null);
  }

  const validCount = rows.filter((r) => r.valid).length;
  const errorCount = rows.length - validCount;
  const warningCount = rows.filter((r) => r.warning).length;

  return (
    <div>
      <Link
        href="/admin/students"
        className="text-sm text-slate-500 hover:text-slate-800 mb-4 inline-flex items-center gap-1.5 transition-colors"
      >
        <ArrowLeft size={16} /> Kembali ke daftar siswa
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-1">Import Siswa</h1>
        <p className="text-slate-500 text-sm">
          Tambahkan banyak siswa sekaligus dari file Excel
        </p>
      </div>

      {/* Step 1 â€” Template */}
      <div className="glass rounded-2xl p-6 mb-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-indigo-600 font-bold text-sm shrink-0">
            1
          </div>
          <div>
            <h2 className="font-semibold text-slate-800">Unduh Template</h2>
            <p className="text-sm text-slate-500 mt-1">
              Gunakan template agar format kolom sesuai. Jangan ubah judul
              kolom.
            </p>
          </div>
        </div>
        <button
          onClick={downloadTemplate}
          className="ml-11 px-5 py-2.5 rounded-xl btn-primary text-sm flex items-center gap-2"
        >
          <Download size={16} /> Download Template Excel
        </button>

        <div className="ml-11 mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200/60 text-xs text-slate-500">
          <strong className="text-slate-600">Kolom template:</strong> Nama
          (wajib) Â· Kelas Â· Telepon Siswa Â· Nama Orang Tua Â· WA Orang Tua Â·
          Status
        </div>
      </div>

      {/* Step 2 â€” Upload */}
      <div className="glass rounded-2xl p-6 mb-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-indigo-600 font-bold text-sm shrink-0">
            2
          </div>
          <div>
            <h2 className="font-semibold text-slate-800">Upload File Excel</h2>
            <p className="text-sm text-slate-500 mt-1">
              Format yang didukung: .xlsx, .xls
            </p>
          </div>
        </div>

        <label className="ml-11 flex flex-col items-center justify-center gap-2 px-6 py-10 rounded-xl border-2 border-dashed border-slate-200/70 hover:border-blue-400/40 hover:bg-blue-500/5 cursor-pointer transition-all">
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFile}
            className="hidden"
          />
          <FileSpreadsheet size={32} className="text-indigo-500" />
          <div className="text-sm text-slate-800 font-medium">
            {fileName || "Klik untuk pilih file Excel"}
          </div>
          <div className="text-xs text-slate-500">
            {fileName ? "Klik lagi untuk ganti file" : "atau drag & drop file"}
          </div>
        </label>
      </div>

      {/* Success card */}
      {importedCount !== null && (
        <div className="glass rounded-2xl p-6 mb-6 border border-emerald-500/30 bg-emerald-500/5">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={32} className="text-emerald-600 shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-emerald-300">
                Import berhasil!
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                {importedCount} siswa telah ditambahkan ke database.
              </p>
            </div>
            <Link
              href="/admin/students"
              className="px-4 py-2 rounded-xl btn-primary text-sm"
            >
              Lihat Data
            </Link>
          </div>
        </div>
      )}

      {/* Step 3 â€” Preview */}
      {rows.length > 0 && (
        <div className="glass rounded-2xl p-6">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-indigo-600 font-bold text-sm shrink-0">
              3
            </div>
            <div className="flex-1">
              <h2 className="font-semibold text-slate-800">Preview & Import</h2>
              <p className="text-sm text-slate-500 mt-1">
                Periksa data sebelum diimpor ke database.
              </p>
            </div>
          </div>

          {/* Summary badges */}
          <div className="ml-11 flex flex-wrap gap-2 mb-4">
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
              <CheckCircle2 size={12} /> {validCount} valid
            </span>
            {errorCount > 0 && (
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-500/15 text-rose-600 border border-red-500/30 flex items-center gap-1">
                <XCircle size={12} /> {errorCount} error
              </span>
            )}
            {warningCount > 0 && (
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-600 border border-amber-500/30 flex items-center gap-1">
                <AlertTriangle size={12} /> {warningCount} peringatan
              </span>
            )}
          </div>

          <div className="ml-11 overflow-x-auto rounded-xl border border-slate-200/60">
            <table className="w-full min-w-[900px] glass-table">
              <thead>
                <tr>
                  <th className="p-3 text-left">Baris</th>
                  <th className="p-3 text-left">Nama</th>
                  <th className="p-3 text-left">Kelas</th>
                  <th className="p-3 text-left">Ortu</th>
                  <th className="p-3 text-left">WA Ortu</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.rowNum}
                    className={
                      !r.valid
                        ? "bg-red-500/5"
                        : r.warning
                        ? "bg-amber-500/5"
                        : ""
                    }
                  >
                    <td className="p-3 text-xs text-slate-500 font-mono">
                      {r.rowNum}
                    </td>
                    <td className="p-3 text-sm text-slate-800">
                      {r.name || (
                        <span className="text-rose-600 italic">(kosong)</span>
                      )}
                    </td>
                    <td className="p-3 text-sm text-slate-500">
                      {r.grade_level || "-"}
                    </td>
                    <td className="p-3 text-sm text-slate-500">
                      {r.parent_name || "-"}
                    </td>
                    <td className="p-3 text-sm">
                      {r.parent_phone ? (
                        <span className="text-emerald-600">
                          {r.parent_phone}
                        </span>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>
                    <td className="p-3 text-sm text-slate-500">{r.status}</td>
                    <td className="p-3 text-xs">
                      {r.error ? (
                        <span className="text-rose-600 flex items-center gap-1">
                          <XCircle size={12} /> {r.error}
                        </span>
                      ) : r.warning ? (
                        <span className="text-amber-600 flex items-center gap-1">
                          <AlertTriangle size={12} /> {r.warning}
                        </span>
                      ) : (
                        <span className="text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 size={12} /> OK
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="ml-11 mt-4 flex flex-wrap gap-2">
            <button
              onClick={doImport}
              disabled={importing || validCount === 0}
              className="px-6 py-2.5 rounded-xl btn-primary text-sm flex items-center gap-2 disabled:opacity-50"
            >
              {importing ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Mengimpor...
                </>
              ) : (
                <>
                  <Upload size={16} />
                  Import {validCount} Siswa
                </>
              )}
            </button>
            <button
              onClick={reset}
              className="px-5 py-2.5 rounded-xl btn-glass text-sm flex items-center gap-2"
            >
              <RotateCcw size={16} /> Reset
            </button>
          </div>

          {warningCount > 0 && (
            <p className="ml-11 mt-3 text-xs text-amber-600/80">
              âš ï¸ Baris dengan peringatan (nama sudah ada) tetap akan diimpor â€”
              mungkin bisa jadi duplikat. Hapus dulu baris tersebut jika tidak
              ingin duplikat.
            </p>
          )}
        </div>
      )}
    </div>
  );
}