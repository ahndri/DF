import RequestForm from "@/components/requests/RequestForm";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function CreateRequestPage() {
  const session = await getServerSession(authOptions);
  
  if (!session || session.user.role !== "USER") {
    redirect("/dashboard");
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Buat Permintaan Akuisisi Data</h1>
      <RequestForm />
    </div>
  );
}
