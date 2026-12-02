import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RegistrationForm from "@/components/registration/RegistrationForm";
import { SITE } from "@/lib/config";

export const metadata = {
  title: `Daftar Les — ${SITE.name}`,
  description: "Formulir pendaftaran les belajar Griya Ilmu.",
};

export default function DaftarPage() {
  return (
    <>
      <Navbar />
      <main className="pt-32 pb-24 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 mb-3">
              Formulir <span className="gradient-text">Pendaftaran</span>
            </h1>
            <p className="text-sm text-slate-600">
              Isi data di bawah — tim admin akan menghubungi via WhatsApp untuk konfirmasi.
            </p>
          </div>
          <RegistrationForm />
        </div>
      </main>
      <Footer />
    </>
  );
}