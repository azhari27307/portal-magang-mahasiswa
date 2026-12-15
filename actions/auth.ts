// File: actions/auth.ts
"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type AuthState = {
  error?: string;
} | undefined;

export async function registerAction(prevState: AuthState, formData: FormData): Promise<AuthState> {
  const name = (formData.get("name") as string)?.trim();
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;
  const role = formData.get("role") as string;

  if (!name || !email || !password || !role) {
    return { error: "Semua kolom dan pilihan peran wajib diisi!" };
  }

  if (role !== "MAHASISWA" && role !== "PERUSAHAAN") {
    return { error: "Pilihan peran tidak valid!" };
  }

  if (password.length < 6) {
    return { error: "Password minimal 6 karakter!" };
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return { error: "Email sudah terdaftar! Silakan gunakan email lain atau login." };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
      },
    });
  } catch {
    return { error: "Terjadi kesalahan pada server saat mendaftarkan akun." };
  }

  redirect("/login?registered=1");
}

export async function loginAction(prevState: AuthState, formData: FormData): Promise<AuthState> {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email dan password wajib diisi!" };
  }

  let targetDashboard = "/dashboard/mahasiswa";

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return { error: "Email tidak ditemukan dalam sistem!" };
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return { error: "Password yang Anda masukkan salah!" };
    }

    const sessionPayload = JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      loginAt: new Date().toISOString(),
    });

    const cookieStore = await cookies();
    cookieStore.set("portal_session", sessionPayload, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 1 hari
      path: "/",
    });

    targetDashboard =
      user.role === "PERUSAHAAN" ? "/dashboard/perusahaan" : "/dashboard/mahasiswa";
  } catch {
    return { error: "Gagal memproses login. Pastikan MySQL XAMPP aktif." };
  }

  redirect(targetDashboard);
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("portal_session");
  redirect("/login");
}