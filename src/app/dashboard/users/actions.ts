"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function createUser(data: FormData) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== "ADMIN") throw new Error("Unauthorized");

  const username = data.get("username") as string;
  const password = data.get("password") as string;
  const officeName = data.get("officeName") as string;

  if (!username || !password || !officeName) {
    return { error: "Semua field harus diisi" };
  }

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    return { error: "Username sudah digunakan" };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      username,
      password: hashedPassword,
      officeName,
      role: "USER"
    }
  });

  revalidatePath("/dashboard/users");
  return { success: true };
}

export async function deleteUser(userId: number) {
  const session = await getServerSession(authOptions);
  if (session?.user.role !== "ADMIN") throw new Error("Unauthorized");

  await prisma.user.delete({ where: { id: userId } });
  revalidatePath("/dashboard/users");
  return { success: true };
}
