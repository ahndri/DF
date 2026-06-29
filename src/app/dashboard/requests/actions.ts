"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { writeFile } from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";

export async function createRequest(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "USER") {
    return { error: "Unauthorized" };
  }

  const dataString = formData.get("data") as string;
  if (!dataString) return { error: "Data tidak valid" };

  const data = JSON.parse(dataString);
  
  const letterFile = formData.get("letterFile") as File;
  if (!letterFile || letterFile.size === 0) {
    return { error: "Surat permintaan wajib diupload" };
  }
  if (letterFile.size > 2 * 1024 * 1024) {
    return { error: "Ukuran surat permintaan maksimal 2MB" };
  }

  // Save Letter File
  const letterFilename = `${Date.now()}_${letterFile.name.replace(/\s/g, "_")}`;
  const letterPath = path.join(process.cwd(), "public", "uploads", letterFilename);
  const letterBuffer = Buffer.from(await letterFile.arrayBuffer());
  await writeFile(letterPath, letterBuffer);

  const evidenceData = [];
  
  for (let i = 0; i < data.evidences.length; i++) {
    const ev = data.evidences[i];
    const photoFile = formData.get(`evidencePhoto_${i}`) as File;
    if (!photoFile || photoFile.size === 0) {
      return { error: `Foto barang bukti ${i + 1} wajib diupload` };
    }
    if (photoFile.size > 2 * 1024 * 1024) {
      return { error: `Ukuran foto barang bukti ${i + 1} maksimal 2MB` };
    }
    const photoFilename = `${Date.now()}_${photoFile.name.replace(/\s/g, "_")}`;
    const photoPath = path.join(process.cwd(), "public", "uploads", photoFilename);
    const photoBuffer = Buffer.from(await photoFile.arrayBuffer());
    await writeFile(photoPath, photoBuffer);

    evidenceData.push({
      type: ev.type,
      modelName: ev.modelName,
      color: ev.color,
      imei1: ev.imei1 || null,
      imei2: ev.imei2 || null,
      condition: ev.condition,
      completeness: ev.completeness,
      photoUrl: `/uploads/${photoFilename}`
    });
  }

  const newRequest = await prisma.request.create({
    data: {
      date: new Date(data.date),
      officeName: session.user.officeName as string,
      email: data.email,
      phone: data.phone,
      picName: data.picName,
      caseName: data.caseName,
      requestedData: data.requestedData,
      letterFileUrl: `/uploads/${letterFilename}`,
      userId: parseInt(session.user.id),
      status: "PENDING",
      evidences: {
        create: evidenceData
      }
    }
  });

  revalidatePath("/dashboard/requests");
  return { success: true, requestId: newRequest.id };
}

export async function updateRequest(requestId: number, formData: FormData) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "USER") {
    return { error: "Unauthorized" };
  }

  const existingRequest = await prisma.request.findUnique({
    where: { id: requestId },
    include: { evidences: true }
  });

  if (!existingRequest || existingRequest.userId !== parseInt(session.user.id)) {
    return { error: "Permintaan tidak ditemukan" };
  }

  const dataString = formData.get("data") as string;
  if (!dataString) return { error: "Data tidak valid" };
  const data = JSON.parse(dataString);

  let letterFileUrl = existingRequest.letterFileUrl;
  const letterFile = formData.get("letterFile") as File | null;
  if (letterFile && letterFile.size > 0) {
    if (letterFile.size > 2 * 1024 * 1024) return { error: "Ukuran surat maksimal 2MB" };
    const letterFilename = `${Date.now()}_${letterFile.name.replace(/\s/g, "_")}`;
    const letterPath = path.join(process.cwd(), "public", "uploads", letterFilename);
    await writeFile(letterPath, Buffer.from(await letterFile.arrayBuffer()));
    letterFileUrl = `/uploads/${letterFilename}`;
  }

  const evidenceData = [];
  
  for (let i = 0; i < data.evidences.length; i++) {
    const ev = data.evidences[i];
    let photoUrl = ev.existingPhotoUrl;

    const photoFile = formData.get(`evidencePhoto_${i}`) as File | null;
    if (photoFile && photoFile.size > 0) {
      if (photoFile.size > 2 * 1024 * 1024) return { error: `Ukuran foto barang bukti ${i + 1} maksimal 2MB` };
      const photoFilename = `${Date.now()}_${photoFile.name.replace(/\s/g, "_")}`;
      const photoPath = path.join(process.cwd(), "public", "uploads", photoFilename);
      await writeFile(photoPath, Buffer.from(await photoFile.arrayBuffer()));
      photoUrl = `/uploads/${photoFilename}`;
    }

    if (!photoUrl) {
      return { error: `Foto barang bukti ${i + 1} wajib ada` };
    }

    evidenceData.push({
      type: ev.type,
      modelName: ev.modelName,
      color: ev.color,
      imei1: ev.imei1 || null,
      imei2: ev.imei2 || null,
      condition: ev.condition,
      completeness: ev.completeness,
      photoUrl: photoUrl
    });
  }

  // Delete old evidences
  await prisma.evidence.deleteMany({ where: { requestId } });

  await prisma.request.update({
    where: { id: requestId },
    data: {
      date: new Date(data.date),
      email: data.email,
      phone: data.phone,
      picName: data.picName,
      caseName: data.caseName,
      requestedData: data.requestedData,
      letterFileUrl,
      status: "PENDING", // reset status to pending when updated
      adminNote: null,
      evidences: {
        create: evidenceData
      }
    }
  });

  revalidatePath("/dashboard/requests");
  revalidatePath(`/dashboard/requests/${requestId}`);
  return { success: true };
}

export async function verifyRequest(requestId: number, status: string, note: string) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== "ADMIN") return { error: "Unauthorized" };

  await prisma.request.update({
    where: { id: requestId },
    data: {
      status,
      adminNote: note
    }
  });

  revalidatePath("/dashboard/requests");
  revalidatePath(`/dashboard/requests/${requestId}`);
  return { success: true };
}

