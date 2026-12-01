import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { SITE } from "@/lib/config";
import RegisterSW from "./RegisterSW";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${SITE.name} — ${SITE.tagline}`,
  description: SITE.description,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE.name,
  },
};

export const viewport: Viewport = {
  themeColor: "#eef2ff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={poppins.variable}>
      <body className="font-sans bg-[#eef2ff] text-slate-800 antialiased">
        <RegisterSW />
        {children}
        <Toaster
          theme="light"
          position="top-center"
          toastOptions={{
            style: {
              background: "#f5f7ff",
              border: "1px solid rgba(99, 102, 241, 0.2)",
              color: "#1e293b",
              borderRadius: "20px",
              boxShadow:
                "8px 8px 20px rgba(174, 186, 214, 0.6), -8px -8px 20px rgba(255, 255, 255, 0.9)",
            },
          }}
        />
      </body>
    </html>
  );
}