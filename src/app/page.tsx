import Link from "next/link";

export default function Home() {
  return (
    <main className="container flex items-center justify-center min-h-screen">
      <div className="glass-panel p-8 max-w-3xl w-full animate-fade-in text-center">
        <h1 className="text-3xl font-bold mb-4" style={{ color: "var(--primary)" }}>SIPADA</h1>
        <h2 className="text-xl mb-8">Sistem Informasi Permintaan Akuisisi Data</h2>
        
        <div className="glass-card p-6 mb-8 text-left">
          <h3 className="mb-4">Panduan Singkat Permintaan Akuisisi Data</h3>
          <ol style={{ listStylePosition: "inside", lineHeight: "1.8", color: "var(--text-muted)" }}>
            <li>1. Silakan <strong>Login</strong> menggunakan akun Kantor Imigrasi Anda.</li>
            <li>2. Pilih menu <strong>Buat Permintaan</strong> dari dashboard Anda.</li>
            <li>3. Isi seluruh form yang diwajibkan termasuk upload surat permintaan dan data barang bukti.</li>
            <li>4. Tunggu proses verifikasi dari Admin pusat. Anda dapat memantau status pada dashboard.</li>
            <li>5. Jika status <em>Perlu Perbaikan</em>, Anda dapat mengedit data permintaan Anda.</li>
          </ol>
        </div>

        <Link href="/login" className="btn btn-primary" style={{ fontSize: "1.1rem", padding: "0.75rem 2rem" }}>
          Login ke SIPADA
        </Link>
      </div>
    </main>
  );
}
