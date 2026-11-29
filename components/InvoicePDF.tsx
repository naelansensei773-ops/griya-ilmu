"use client";

import { useRef } from "react";
import { SITE } from "@/lib/config";
import { fmtRupiah, fmtPeriod } from "@/lib/payments";

type InvoiceProps = {
  invoiceNo: string;
  date: string;
  studentName: string;
  parentName: string;
  period: string;
  amount: number;
  method: string;
  status: "tagihan" | "lunas";
  dueDate?: string;
  notes?: string;
};

export default function InvoicePDF(props: InvoiceProps) {
  const ref = useRef<HTMLDivElement>(null);

  async function downloadPDF() {
    if (!ref.current) return;
    const html2pdf = (await import("html2pdf.js")).default;
    html2pdf()
      .set({
        margin: [5, 5, 5, 5],
        filename: `Invoice-${props.invoiceNo}.pdf`,
        image: { type: "jpeg", quality: 1 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          scrollY: 0,
          scrollX: 0,
          windowWidth: 794,
        },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      })
      .from(ref.current)
      .save();
  }

  const isLunas = props.status === "lunas";

  return (
    <div>
      <button
        onClick={downloadPDF}
        className="text-xs px-3 py-1.5 rounded-lg font-medium text-white"
        style={{ backgroundColor: "#0F2C4C" }}
      >
        📄 Unduh PDF
      </button>

      {/* Konten tersembunyi — off-screen agar dimensi akurat saat capture */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "-9999px",
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        <div
          ref={ref}
          style={{
            padding: "10mm",
            fontFamily: "Arial, sans-serif",
            color: "#0F2C4C",
            width: "794px",
            boxSizing: "border-box",
            backgroundColor: "white",
            lineHeight: 1.35,
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              borderBottom: "3px solid #0F2C4C",
              paddingBottom: "12px",
              marginBottom: "14px",
              pageBreakInside: "avoid",
            }}
          >
            <div>
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "10px",
                  backgroundColor: "#0F2C4C",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  fontSize: "16px",
                  marginBottom: "6px",
                }}
              >
                {SITE.initials}
              </div>
              <h1 style={{ margin: 0, fontSize: "18px" }}>{SITE.name}</h1>
              <p style={{ margin: "2px 0 0", fontSize: "11px", color: "#666" }}>
                {SITE.tagline}
              </p>
              <p style={{ margin: "6px 0 0", fontSize: "10px", color: "#666" }}>
                {SITE.address}
                <br />
                {SITE.whatsapp} · {SITE.email}
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  fontSize: "22px",
                  fontWeight: "bold",
                  color: isLunas ? "#16a34a" : "#C9673B",
                }}
              >
                {isLunas ? "LUNAS" : "TAGIHAN"}
              </div>
              <p style={{ margin: "6px 0 0", fontSize: "11px" }}>
                No. Invoice: <strong>{props.invoiceNo}</strong>
              </p>
              <p style={{ margin: "2px 0 0", fontSize: "11px" }}>
                Tanggal: {props.date}
              </p>
            </div>
          </div>

          {/* Info Siswa */}
          <div
            style={{
              display: "flex",
              gap: "30px",
              marginBottom: "14px",
              fontSize: "12px",
              pageBreakInside: "avoid",
            }}
          >
            <div>
              <p style={{ margin: 0, color: "#888", fontSize: "10px" }}>
                DITAGIHKAN KEPADA
              </p>
              <p style={{ margin: "3px 0 0", fontWeight: "bold" }}>
                {props.parentName || "Wali Murid"}
              </p>
              <p style={{ margin: "2px 0 0", color: "#555" }}>
                Orang tua dari {props.studentName}
              </p>
            </div>
            <div>
              <p style={{ margin: 0, color: "#888", fontSize: "10px" }}>
                PERIODE
              </p>
              <p style={{ margin: "3px 0 0", fontWeight: "bold" }}>
                {fmtPeriod(props.period)}
              </p>
              {props.dueDate && (
                <p style={{ margin: "2px 0 0", color: "#555" }}>
                  Jatuh tempo: {props.dueDate}
                </p>
              )}
            </div>
          </div>

          {/* Tabel */}
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "12px",
              marginBottom: "14px",
              pageBreakInside: "avoid",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#F4F5F7" }}>
                <th
                  style={{
                    padding: "8px",
                    textAlign: "left",
                    borderBottom: "2px solid #ddd",
                  }}
                >
                  Deskripsi
                </th>
                <th
                  style={{
                    padding: "8px",
                    textAlign: "right",
                    borderBottom: "2px solid #ddd",
                  }}
                >
                  Jumlah
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: "8px", borderBottom: "1px solid #eee" }}>
                  Biaya Les — {fmtPeriod(props.period)}
                  {props.notes && (
                    <div style={{ fontSize: "10px", color: "#888" }}>
                      {props.notes}
                    </div>
                  )}
                </td>
                <td
                  style={{
                    padding: "8px",
                    textAlign: "right",
                    borderBottom: "1px solid #eee",
                  }}
                >
                  {fmtRupiah(props.amount)}
                </td>
              </tr>
              <tr>
                <td
                  style={{
                    padding: "8px",
                    fontWeight: "bold",
                    fontSize: "14px",
                  }}
                >
                  TOTAL
                </td>
                <td
                  style={{
                    padding: "8px",
                    textAlign: "right",
                    fontWeight: "bold",
                    fontSize: "14px",
                    color: "#0F2C4C",
                  }}
                >
                  {fmtRupiah(props.amount)}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Metode Pembayaran */}
          <div
            style={{
              backgroundColor: "#F4F5F7",
              borderRadius: "8px",
              padding: "10px",
              fontSize: "11px",
              marginBottom: "16px",
              pageBreakInside: "avoid",
            }}
          >
            <p style={{ margin: 0, fontWeight: "bold" }}>Metode Pembayaran</p>
            <p style={{ margin: "4px 0 0", color: "#555" }}>
              {props.method === "Tunai" && "💵 Tunai — langsung ke admin."}
              {props.method === "Transfer" &&
                "🏦 Transfer bank — hubungi admin untuk nomor rekening."}
              {props.method === "QRIS" &&
                "📱 QRIS — minta kode QR ke admin, lalu scan dengan aplikasi bank/e-wallet."}
              {props.method === "Lainnya" && "Hubungi admin untuk detail."}
            </p>
          </div>

          <div
            style={{
              borderTop: "1px solid #ddd",
              paddingTop: "10px",
              fontSize: "10px",
              color: "#888",
              textAlign: "center",
              pageBreakInside: "avoid",
            }}
          >
            Terima kasih telah mempercayakan pendidikan putra/putri Anda kepada{" "}
            {SITE.name}.
            <br />
            Invoice ini sah dan dibuat secara otomatis oleh sistem.
          </div>
        </div>
      </div>
    </div>
  );
}