// File: actions/application.ts
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

export type ApplyActionState = {
  error?: string;
  success?: string;
} | undefined;

export async function applyInternshipAction(
  prevState: ApplyActionState,
  formData: FormData
): Promise<ApplyActionState> {
  const session = await getSession();
  if (!session) {
    return { error: "Silakan login terlebih dahulu sebagai Mahasiswa untuk melamar." };
  }

  if (session.role !== "MAHASISWA") {
    return { error: "Akun Perusahaan tidak dapat mengajukan lamaran magang." };
  }

  const internshipId = Number(formData.get("internshipId"));
  if (!internshipId) {
    return { error: "ID lowongan tidak valid." };
  }

  try {
    // 1. Cek apakah lowongan masih tersedia & belum melewati batas akhir
    const internship = await prisma.internship.findUnique({
      where: { id: internshipId },
    });

    if (!internship) {
      return { error: "Lowongan magang tidak ditemukan." };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (new Date(internship.batasAkhir) < today) {
      return { error: "Maaf, batas akhir pendaftaran untuk lowongan ini sudah berakhir." };
    }

    // 2. Cek kelengkapan profil akademik & berkas CV PDF mahasiswa
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: session.id },
    });

    if (!profile || !profile.cvUrl) {
      return {
        error:
          "Profil akademik atau berkas CV PDF Anda belum lengkap. Silakan lengkapi di menu Kelola Profil & CV terlebih dahulu.",
      };
    }

    // 3. Validasi pencegahan lamaran ganda pada lowongan yang sama
    const existingApplication = await prisma.application.findUnique({
      where: {
        internshipId_studentId: {
          internshipId,
          studentId: session.id,
        },
      },
    });

    if (existingApplication) {
      return {
        error: "Anda sudah pernah melamar pada lowongan ini. Lamaran ganda tidak diperbolehkan.",
      };
    }

    // 4. Simpan lamaran baru ke database dengan status awal "Terkirim"
    await prisma.application.create({
      data: {
        internshipId,
        studentId: session.id,
        status: "Terkirim",
      },
    });

    revalidatePath(`/internships/${internshipId}`);
    revalidatePath("/dashboard/mahasiswa");
    revalidatePath(`/dashboard/perusahaan/pelamar/${internshipId}`);

    return {
      success: "Lamaran Anda berhasil dikirim! Pantau status seleksi di Dashboard Mahasiswa.",
    };
  } catch {
    return { error: "Terjadi kesalahan saat memproses pengajuan lamaran." };
  }
}

export async function updateApplicationStatusAction(
  applicationId: number,
  newStatus: string,
  internshipId: number
) {
  const session = await getSession();
  if (!session || session.role !== "PERUSAHAAN") {
    return { error: "Akses ditolak." };
  }

  const ALLOWED_STATUS = ["Terkirim", "Direview", "Wawancara", "Diterima", "Ditolak"];
  if (!ALLOWED_STATUS.includes(newStatus)) {
    return { error: "Status lamaran tidak valid." };
  }

  try {
    // Pastikan lowongan memang milik perusahaan yang sedang login
    const internship = await prisma.internship.findFirst({
      where: { id: internshipId, companyId: session.id },
    });

    if (!internship) {
      return { error: "Anda tidak memiliki hak akses atas lowongan ini." };
    }

    await prisma.application.update({
      where: { id: applicationId },
      data: { status: newStatus },
    });

    revalidatePath(`/dashboard/perusahaan/pelamar/${internshipId}`);
    revalidatePath("/dashboard/mahasiswa");

    return { success: `Status pelamar berhasil diubah menjadi ${newStatus}.` };
  } catch {
    return { error: "Gagal memperbarui status lamaran." };
  }
}