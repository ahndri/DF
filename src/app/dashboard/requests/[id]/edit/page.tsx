import RequestForm from "@/components/requests/RequestForm";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function EditRequestPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "USER") {
    redirect("/dashboard");
  }

  const requestId = parseInt(params.id);
  const request = await prisma.request.findUnique({
    where: { id: requestId },
    include: { evidences: true }
  });

  if (!request || request.userId !== parseInt(session.user.id)) {
    return <div>Permintaan tidak ditemukan</div>;
  }

  if (request.status === "APPROVED") {
    return <div>Permintaan yang sudah disetujui tidak dapat diubah</div>;
  }

  const initialData = {
    id: request.id,
    date: request.date.toISOString(),
    email: request.email,
    phone: request.phone,
    picName: request.picName,
    caseName: request.caseName,
    requestedData: request.requestedData,
    evidences: request.evidences.map((ev: any) => ({
      id: ev.id,
      type: ev.type,
      modelName: ev.modelName,
      color: ev.color,
      imei1: ev.imei1 || "",
      imei2: ev.imei2 || "",
      condition: ev.condition,
      completeness: ev.completeness,
      existingPhotoUrl: ev.photoUrl
    }))
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Edit Permintaan Akuisisi Data</h1>
      {request.adminNote && (
        <div className="mb-6 p-4 bg-red-900/30 border border-red-500 rounded-lg">
          <h3 className="font-bold text-red-400 mb-2">Catatan Perbaikan dari Admin:</h3>
          <p>{request.adminNote}</p>
        </div>
      )}
      <RequestForm initialData={initialData} />
    </div>
  );
}
