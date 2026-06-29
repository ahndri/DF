import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: { startDate?: string; endDate?: string; officeName?: string; status?: string };
}) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== "ADMIN") redirect("/dashboard");

  const { startDate, endDate, officeName, status } = searchParams;

  const whereClause: any = {};
  
  if (startDate && endDate) {
    whereClause.date = {
      gte: new Date(startDate),
      lte: new Date(endDate),
    };
  }
  if (officeName) {
    whereClause.officeName = { contains: officeName };
  }
  if (status) {
    whereClause.status = status;
  }

  const requests = await prisma.request.findMany({
    where: whereClause,
    orderBy: { date: "desc" }
  });

  const offices = await prisma.user.findMany({
    where: { role: "USER" },
    select: { officeName: true },
    distinct: ["officeName"]
  });

  return (
    <div className="glass-card p-6">
      <div className="flex justify-between items-center mb-6 print:hidden">
        <h1 className="text-2xl font-bold">Laporan Permintaan Akuisisi Data</h1>
        <button onClick={() => {}} className="btn btn-primary" style={{ display: "none" }} id="print-btn">
          Cetak PDF
        </button>
      </div>

      <div className="print:block hidden mb-6 text-center">
        <h2 className="text-2xl font-bold text-black">Laporan Permintaan Akuisisi Data</h2>
        <p className="text-gray-600">Sistem Informasi SIPADA</p>
      </div>

      <form className="glass-panel p-4 mb-6 grid grid-cols-1 md:grid-cols-5 gap-4 print:hidden">
        <div className="form-group">
          <label className="form-label">Mulai Tanggal</label>
          <input type="date" name="startDate" defaultValue={startDate} className="form-input" />
        </div>
        <div className="form-group">
          <label className="form-label">Sampai Tanggal</label>
          <input type="date" name="endDate" defaultValue={endDate} className="form-input" />
        </div>
        <div className="form-group">
          <label className="form-label">Kantor Imigrasi</label>
          <select name="officeName" defaultValue={officeName || ""} className="form-select">
            <option value="">Semua Kantor</option>
            {offices.map((off: any) => (
              <option key={off.officeName} value={off.officeName!}>{off.officeName}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Status</label>
          <select name="status" defaultValue={status || ""} className="form-select">
            <option value="">Semua Status</option>
            <option value="PENDING">Menunggu</option>
            <option value="APPROVED">Disetujui</option>
            <option value="REJECTED">Perlu Perbaikan</option>
          </select>
        </div>
        <div className="form-group flex items-end gap-2">
          <button type="submit" className="btn btn-secondary w-full h-[42px]">Filter</button>
          <Link href="/dashboard/reports" className="btn btn-secondary h-[42px] px-3 border border-white/20">Reset</Link>
        </div>
      </form>

      <div className="table-container bg-white print:border-none print:shadow-none">
        <table className="w-full text-black print:text-black">
          <thead>
            <tr className="bg-gray-100 text-gray-800">
              <th className="print:border print:border-gray-300">Tanggal</th>
              <th className="print:border print:border-gray-300">Kantor Imigrasi</th>
              <th className="print:border print:border-gray-300">PIC</th>
              <th className="print:border print:border-gray-300">Kasus</th>
              <th className="print:border print:border-gray-300">Status</th>
            </tr>
          </thead>
          <tbody>
            {requests.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-4 text-gray-500">Data tidak ditemukan.</td>
              </tr>
            ) : (
              requests.map((req: any) => (
                <tr key={req.id} className="border-b border-gray-200">
                  <td className="print:border print:border-gray-300 text-gray-800">{new Date(req.date).toLocaleDateString("id-ID")}</td>
                  <td className="print:border print:border-gray-300 text-gray-800">{req.officeName}</td>
                  <td className="print:border print:border-gray-300 text-gray-800">{req.picName}</td>
                  <td className="print:border print:border-gray-300 text-gray-800">{req.caseName}</td>
                  <td className="print:border print:border-gray-300">
                    <span className={`text-sm font-bold ${
                      req.status === 'PENDING' ? 'text-yellow-600' : 
                      req.status === 'APPROVED' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {req.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      <script dangerouslySetInnerHTML={{
        __html: `
          document.getElementById('print-btn').style.display = 'inline-flex';
          document.getElementById('print-btn').onclick = function() { window.print(); }
        `
      }} />
      
      <style dangerouslySetInnerHTML={{
        __html: `
          @media print {
            body { background: white !important; color: black !important; }
            .glass-card, .glass-panel { background: white !important; border: none !important; box-shadow: none !important; }
            * { color: black !important; text-shadow: none !important; }
          }
        `
      }} />
    </div>
  );
}
