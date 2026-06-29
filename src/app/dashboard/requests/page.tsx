import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function RequestsPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const isAdmin = session.user.role === "ADMIN";

  const requests = await prisma.request.findMany({
    where: isAdmin ? {} : { userId: parseInt(session.user.id) },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="glass-card p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Daftar Permintaan Akuisisi Data</h1>
        {!isAdmin && (
          <Link href="/dashboard/requests/create" className="btn btn-primary">
            + Buat Permintaan
          </Link>
        )}
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tanggal</th>
              {isAdmin && <th>Kantor Imigrasi</th>}
              <th>Kasus</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {requests.length === 0 ? (
              <tr>
                <td colSpan={isAdmin ? 6 : 5} className="text-center py-4">Belum ada permintaan.</td>
              </tr>
            ) : (
              requests.map((req: any) => (
                <tr key={req.id}>
                  <td>#{req.id}</td>
                  <td>{new Date(req.date).toLocaleDateString("id-ID")}</td>
                  {isAdmin && <td>{req.officeName}</td>}
                  <td>{req.caseName}</td>
                  <td>
                    <span className={`badge badge-${req.status.toLowerCase()}`}>
                      {req.status === "PENDING" ? "Menunggu" : req.status === "APPROVED" ? "Disetujui" : "Perlu Perbaikan"}
                    </span>
                  </td>
                  <td>
                    <Link href={`/dashboard/requests/${req.id}`} className="btn btn-secondary py-1 px-3 text-xs">
                      Detail
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
