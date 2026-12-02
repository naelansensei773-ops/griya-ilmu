"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Wallet, MessageCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getCurrentParent, getMyChildren } from "@/lib/services/parentAuthService";
import type { ParentChild, ChildPayment } from "@/lib/types/parent";
import { formatRupiah, formatDate, formatPeriod, netAmount } from "@/lib/utils/format";
import InvoicePDF from "@/components/InvoicePDF";
import { waLink } from "@/lib/config";

const STATUS_STYLE: Record<string, string> = {
  tagihan: "bg-amber-500/15 text-amber-600 border-amber-500/30",
  lunas: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  batal: "bg-rose-500/15 text-rose-600 border-rose-500/30",
};

export default function PembayaranPage() {
  const [children, setChildren] = useState<ParentChild[]>([]);
  const [childId, setChildId] = useState<string>("");
  const [filter, setFilter] = useState<"semua" | "tagihan" | "lunas">("semua");
  const [rows, setRows] = useState<ChildPayment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const p = await getCurrentParent();
      if (!p) return;
      const kids = await getMyChildren(p.phone);
      setChildren(kids);
      if (kids.length > 0) setChildId(kids[0].id);
    })();
  }, []);

  useEffect(() => {
    if (!childId) return;
    (async () => {
      setLoading(true);
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("payments")
          .select("*")
          .eq("student_id", childId)
          .order("payment_date", { ascending: false });
        if (error) throw error;
        setRows((data ?? []) as ChildPayment[]);
      } catch (err: any) {
        toast.error("Gagal memuat: " + (err.message ?? "unknown"));
      } finally {
        setLoading(false);
      }
    })();
  }, [childId]);

  const filtered = useMemo(() => {
    if (filter === "semua") return rows;
    return rows.filter((r) => r.status === filter);
  }, [rows, filter]);

  const unpaidTotal = useMemo(
    () =>
      rows
        .filter((r) => r.status === "tagihan")
        .reduce((s, r) => s + netAmount(r.amount, r.discount ?? 0, r.late_fee ?? 0), 0),
    [rows],
  );

  const activeChild = children.find((c) => c.id === childId);

  function waKonfirmasi(p: ChildPayment) {
    const msg = `Halo Admin Griya Ilmu, saya ${activeChild?.parent_name ?? "orang tua"} ingin konfirmasi pembayaran invoice ${p.invoice_no} untuk ${activeChild?.name} periode ${formatPeriod(p.period)} sebesar ${formatRupiah(netAmount(p.amount, p.discount ?? 0, p.late_fee ?? 0))}.`;
    window.open(waLink(msg), "_blank");
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Tagihan & Pembayaran</h1>
        <p className="text-sm text-slate-500 mt-1">Riwayat tagihan dan pelunasan anak</p>
      </div>

      <div className="glass rounded-2xl p-4 mb-4 flex flex-col md:flex-row gap-3">
        <div className="flex-1">
          <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Pilih Anak</label>
          <select className="w-full px-4 py-2.5 rounded-xl glass-input text-sm" value={childId} onChange={(e) => setChildId(e.target.value)}>
            {children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="flex-1">
          <label className="text-xs text-indigo-600 mb-1.5 block uppercase tracking-wider">Filter Status</label>
          <select className="w-full px-4 py-2.5 rounded-xl glass-input text-sm" value={filter} onChange={(e) => setFilter(e.target.value as any)}>
            <option value="semua">Semua</option>
            <option value="tagihan">Belum Lunas</option>
            <option value="lunas">Lunas</option>
          </select>
        </div>
      </div>

      {unpaidTotal > 0 && (
        <div className="glass rounded-2xl p-4 mb-4 bg-rose-500/5 border-rose-500/20">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 uppercase tracking-wider">Total Belum Lunas</span>
            <span className="text-2xl font-bold text-rose-600">{formatRupiah(unpaidTotal)}</span>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {loading ? (
          <p className="text-center py-8 text-slate-500">Memuat...</p>
        ) : filtered.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center text-slate-500">
            <Wallet size={32} className="mx-auto mb-2 opacity-40" />
            Tidak ada tagihan dengan filter ini.
          </div>
        ) : (
          filtered.map((p) => {
            const net = netAmount(p.amount, p.discount ?? 0, p.late_fee ?? 0);
            return (
              <div key={p.id} className="glass rounded-2xl p-4">
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-indigo-600 font-mono">{p.invoice_no ?? "â€”"}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${STATUS_STYLE[p.status ?? "tagihan"]}`}>
                        {p.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-800 font-medium">{formatPeriod(p.period)}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Jatuh tempo: {formatDate(p.due_date)}
                      {p.paid_at && ` â€¢ Lunas: ${formatDate(p.paid_at)}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${p.status === "lunas" ? "text-emerald-600" : "text-rose-600"}`}>
                      {formatRupiah(net)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-200/40">
                  <InvoicePDF
                    invoiceNo={p.invoice_no ?? "-"}
                    date={formatDate(p.payment_date)}
                    studentName={activeChild?.name ?? "â€”"}
                    parentName={activeChild?.parent_name ?? "â€”"}
                    period={p.period ?? ""}
                    amount={net}
                    method={p.method ?? "Tunai"}
                    status={p.status === "lunas" ? "lunas" : "tagihan"}
                    dueDate={p.due_date ? formatDate(p.due_date) : undefined}
                    notes={p.notes ?? undefined}
                  />
                  {p.status === "tagihan" && (
                    <button onClick={() => waKonfirmasi(p)} className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/30 flex items-center gap-1">
                      <MessageCircle size={12} /> Konfirmasi via WA
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}