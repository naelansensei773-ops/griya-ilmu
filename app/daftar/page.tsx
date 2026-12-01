import RegistrationForm from "@/components/registration/RegistrationForm";

export const metadata = {
  title: "Daftar Les — Griya Ilmu",
  description: "Formulir pendaftaran les belajar Griya Ilmu.",
};

export default function DaftarPage() {
  return (
    <main className="min-h-screen py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Formulir Pendaftaran</h1>
          <p className="text-sm text-slate-400">
            Isi data di bawah — tim admin akan menghubungi via WhatsApp untuk konfirmasi.
          </p>
        </div>
        <RegistrationForm />
      </div>
    </main>
  );
}