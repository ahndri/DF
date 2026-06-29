import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  
  if (!session) return null;

  const isAdmin = session.user.role === "ADMIN";

  const requestFilter = isAdmin ? {} : { userId: parseInt(session.user.id) };

  const [totalRequests, pending, approved, rejected, totalUsers] = await Promise.all([
    prisma.request.count({ where: requestFilter }),
    prisma.request.count({ where: { ...requestFilter, status: "PENDING" } }),
    prisma.request.count({ where: { ...requestFilter, status: "APPROVED" } }),
    prisma.request.count({ where: { ...requestFilter, status: "REJECTED" } }),
    isAdmin ? prisma.user.count({ where: { role: "USER" } }) : Promise.resolve(0)
  ]);

  return (
    <div>
      <h1 className="mb-6">Selamat Datang, {session.user.name}</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="glass-card p-6 flex flex-col gap-2">
          <span className="text-gray-400">Total Permintaan</span>
          <span className="text-3xl font-bold">{totalRequests}</span>
        </div>
        <div className="glass-card p-6 flex flex-col gap-2">
          <span className="text-gray-400">Menunggu Verifikasi</span>
          <span className="text-3xl font-bold text-yellow-400">{pending}</span>
        </div>
        <div className="glass-card p-6 flex flex-col gap-2">
          <span className="text-gray-400">Disetujui</span>
          <span className="text-3xl font-bold text-emerald-400">{approved}</span>
        </div>
        <div className="glass-card p-6 flex flex-col gap-2">
          <span className="text-gray-400">Perlu Perbaikan</span>
          <span className="text-3xl font-bold text-red-400">{rejected}</span>
        </div>
      </div>

      {isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glass-card p-6 flex flex-col gap-2 border-primary/30">
            <span className="text-gray-400">Total User Kanim</span>
            <span className="text-3xl font-bold text-primary">{totalUsers}</span>
          </div>
        </div>
      )}
    </div>
  );
}
