import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import AdminVerifyForm from "./AdminVerifyForm";
import RequestForm from "@/components/requests/RequestForm";

export default async function RequestDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const requestId = parseInt(params.id);
  const request = await prisma.request.findUnique({
    where: { id: requestId },
    include: { evidences: true }
  });

  if (!request) return <div>Permintaan tidak ditemukan</div>;

  const isAdmin = session.user.role === "ADMIN";
  if (!isAdmin && request.userId !== parseInt(session.user.id)) {
    return <div>Unauthorized</div>;
  }

  // If User wants to edit an unverified or rejected request, we show the form
  // We can use a search param like ?edit=true, or just show it conditionally.
  // For simplicity, let's just show details. If user, they can click "Edit" to go to edit mode.
  
  return (
    <div className="glass-card p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Detail Permintaan #{request.id}</h1>
        <span className={`badge badge-${request.status.toLowerCase()} px-4 py-2 text-sm`}>
          {request.status === "PENDING" ? "Menunggu Verifikasi" : request.status === "APPROVED" ? "Disetujui" : "Perlu Perbaikan"}
        </span>
      </div>

      {request.adminNote && (
        <div className="mb-8 p-4 bg-primary/10 border border-primary/30 rounded-lg">
          <h3 className="font-bold text-primary mb-2">Catatan Admin:</h3>
          <p>{request.adminNote}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-xl font-bold mb-4 border-b border-white/10 pb-2">Informasi Umum</h3>
          <table className="w-full text-sm">
            <tbody>
              <tr><td className="py-2 text-gray-400 w-1/3">Tanggal</td><td>{new Date(request.date).toLocaleDateString("id-ID")}</td></tr>
              <tr><td className="py-2 text-gray-400">Kantor Imigrasi</td><td>{request.officeName}</td></tr>
              <tr><td className="py-2 text-gray-400">Email</td><td>{request.email}</td></tr>
              <tr><td className="py-2 text-gray-400">No HP</td><td>{request.phone}</td></tr>
              <tr><td className="py-2 text-gray-400">Nama PIC</td><td>{request.picName}</td></tr>
              <tr><td className="py-2 text-gray-400">Kasus</td><td>{request.caseName}</td></tr>
              <tr><td className="py-2 text-gray-400 align-top">Data Diminta</td><td className="whitespace-pre-wrap">{request.requestedData}</td></tr>
              <tr>
                <td className="py-2 text-gray-400">Surat Permintaan</td>
                <td>
                  <a href={request.letterFileUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                    Lihat / Download Surat
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div>
          <h3 className="text-xl font-bold mb-4 border-b border-white/10 pb-2">Barang Bukti ({request.evidences.length})</h3>
          <div className="flex flex-col gap-4">
            {request.evidences.map((ev: any, i: number) => (
              <div key={ev.id} className="glass-panel p-4 text-sm">
                <div className="font-bold text-primary mb-2">#{i + 1} {ev.type} - {ev.modelName}</div>
                <div className="grid grid-cols-2 gap-2 mb-4 text-gray-300">
                  <div><span className="text-gray-500 block text-xs">Warna</span> {ev.color}</div>
                  <div><span className="text-gray-500 block text-xs">Kondisi</span> {ev.condition}</div>
                  <div><span className="text-gray-500 block text-xs">Kelengkapan</span> {ev.completeness}</div>
                  {ev.imei1 && <div><span className="text-gray-500 block text-xs">IMEI1</span> {ev.imei1}</div>}
                  {ev.imei2 && <div><span className="text-gray-500 block text-xs">IMEI2</span> {ev.imei2}</div>}
                </div>
                <div>
                  <a href={ev.photoUrl} target="_blank" rel="noreferrer" className="block w-full">
                    <img src={ev.photoUrl} alt={`Foto ${ev.type}`} className="w-full h-48 object-cover rounded border border-white/10 hover:opacity-80 transition-opacity" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isAdmin && request.status === "PENDING" && (
        <div className="mt-8 border-t border-white/10 pt-8">
          <h3 className="text-xl font-bold mb-4">Verifikasi Permintaan</h3>
          <AdminVerifyForm requestId={request.id} />
        </div>
      )}

      {!isAdmin && (request.status === "PENDING" || request.status === "REJECTED") && (
        <div className="mt-8 border-t border-white/10 pt-8">
          <Link href={`/dashboard/requests/${request.id}/edit`} className="btn btn-primary">
            Edit Data Permintaan
          </Link>
        </div>
      )}
    </div>
  );
}
