import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import UserForm from "./UserForm";
import DeleteUserButton from "./DeleteUserButton";

export default async function UsersPage() {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== "ADMIN") redirect("/dashboard");

  const users = await prisma.user.findMany({
    where: { role: "USER" },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1">
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold mb-4">Tambah User Kanim</h2>
          <UserForm />
        </div>
      </div>
      
      <div className="lg:col-span-2">
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold mb-4">Daftar User Kantor Imigrasi</h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Kantor Imigrasi</th>
                  <th>Username</th>
                  <th>Tanggal Dibuat</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-4">Belum ada user.</td>
                  </tr>
                ) : (
                  users.map((user: any) => (
                    <tr key={user.id}>
                      <td>{user.officeName}</td>
                      <td>{user.username}</td>
                      <td>{new Date(user.createdAt).toLocaleDateString("id-ID")}</td>
                      <td>
                        <DeleteUserButton userId={user.id} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
