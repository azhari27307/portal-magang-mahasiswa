// File: actions/internship.ts
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

export type InternshipActionState = {
  error?: string;
  success?: string;
} | undefined;

export async function createInternshipAction(
  prevState: InternshipActionState,
  formData: FormData
): Promise<InternshipActionState> {
  const session = await getSession();
  if (!session || session.role !== "PERUSAHAAN") {
    return { error: "Akses ditolak. Silakan login sebagai Perusahaan." };
  }

  const posisi = (formData.get("posisi") as string)?.trim();
  const kategori = (formData.get("kategori") as string)?.trim();
  const deskripsi = (formData.get("deskripsi") as string)?.trim();
  const kualifikasi = (formData.get("kualifikasi") as string)?.trim();
  const lokasi = (formData.get("lokasi") as string)?.trim();
  const durasi = (formData.get("durasi") as string)?.trim();
  const batasAkhirRaw = formData.get("batasAkhir") as string;

  if (!posisi || !kategori || !deskripsi || !kualifikasi || !lokasi || !durasi || !batasAkhirRaw) {
    return { error: "Semua kolom lowongan wajib diisi!" };
  }

  const batasAkhir = new Date(batasAkhirRaw);
  if (isNaN(batasAkhir.getTime())) {
    return { error: "Format tanggal batas akhir pendaftaran tidak valid!" };
  }

  try {
    await prisma.internship.create({
      data: {
        companyId: session.id,
        posisi,
        kategori,
        deskripsi,
        kualifikasi,
        lokasi,
        durasi,
        batasAkhir,
      },
    });

    revalidatePath("/dashboard/perusahaan");
    revalidatePath("/");
    return { success: "Lowongan magang berhasil dipublikasikan!" };
  } catch {
    return { error: "Gagal menyimpan lowongan magang ke database." };
  }
}

export async function updateInternshipAction(
  prevState: InternshipActionState,
  formData: FormData
): Promise<InternshipActionState> {
  const session = await getSession();
  if (!session || session.role !== "PERUSAHAAN") {
    return { error: "Akses ditolak. Silakan login sebagai Perusahaan." };
  }

  const id = Number(formData.get("id"));
  const posisi = (formData.get("posisi") as string)?.trim();
  const kategori = (formData.get("kategori") as string)?.trim();
  const deskripsi = (formData.get("deskripsi") as string)?.trim();
  const kualifikasi = (formData.get("kualifikasi") as string)?.trim();
  const lokasi = (formData.get("lokasi") as string)?.trim();
  const durasi = (formData.get("durasi") as string)?.trim();
  const batasAkhirRaw = formData.get("batasAkhir") as string;

  if (!id || !posisi || !kategori || !deskripsi || !kualifikasi || !lokasi || !durasi || !batasAkhirRaw) {
    return { error: "Semua kolom lowongan wajib diisi!" };
  }

  const batasAkhir = new Date(batasAkhirRaw);
  if (isNaN(batasAkhir.getTime())) {
    return { error: "Format tanggal batas akhir tidak valid!" };
  }

  try {
    // Pastikan lowongan memang milik perusahaan yang sedang login
    const existing = await prisma.internship.findFirst({
      where: { id, companyId: session.id },
    });

    if (!existing) {
      return { error: "Lowongan tidak ditemukan atau bukan milik akun Anda." };
    }

    await prisma.internship.update({
      where: { id },
      data: {
        posisi,
        kategori,
        deskripsi,
        kualifikasi,
        lokasi,
        durasi,
        batasAkhir,
      },
    });

    revalidatePath("/dashboard/perusahaan");
    revalidatePath("/");
    return { success: "Data lowongan berhasil diperbarui!" };
  } catch {
    return { error: "Gagal memperbarui data lowongan." };
  }
}

export async function deleteInternshipAction(id: number) {
  const session = await getSession();
  if (!session || session.role !== "PERUSAHAAN") {
    return { error: "Akses ditolak." };
  }

  try {
    const existing = await prisma.internship.findFirst({
      where: { id, companyId: session.id },
    });

    if (!existing) {
      return { error: "Lowongan tidak ditemukan." };
    }

    await prisma.internship.delete({
      where: { id },
    });

    revalidatePath("/dashboard/perusahaan");
    revalidatePath("/");
    return { success: "Lowongan berhasil dihapus." };
  } catch {
    return { error: "Gagal menghapus lowongan." };
  }
}