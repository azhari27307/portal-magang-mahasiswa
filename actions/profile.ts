// File: actions/profile.ts
"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

export type ProfileState = {
  error?: string;
  success?: string;
} | undefined;

export async function saveProfileAction(
  prevState: ProfileState,
  formData: FormData
): Promise<ProfileState> {
  const session = await getSession();
  if (!session || session.role !== "MAHASISWA") {
    return { error: "Sesi tidak valid. Silakan login kembali sebagai Mahasiswa." };
  }

  const nim = (formData.get("nim") as string)?.trim();
  const jurusan = (formData.get("jurusan") as string)?.trim();
  const semesterRaw = formData.get("semester") as string;
  const skills = (formData.get("skills") as string)?.trim() || "";
  const bio = (formData.get("bio") as string)?.trim() || "";
  const cvFile = formData.get("cv") as File | null;

  const semester = Number(semesterRaw);

  if (!nim || !jurusan || !semester || semester < 1 || semester > 14) {
    return { error: "NIM, Program Studi, dan Semester (1-14) wajib diisi dengan benar!" };
  }

  try {
    // Cek profil lama untuk mengetahui apakah mahasiswa sudah pernah mengunggah CV
    const existingProfile = await prisma.studentProfile.findUnique({
      where: { userId: session.id },
    });

    let cvUrl = existingProfile?.cvUrl || null;

    // Jika mahasiswa memilih file CV baru
    if (cvFile && cvFile.size > 0) {
      // 1. Validasi format wajib PDF
      const isPdfMime = cvFile.type === "application/pdf";
      const isPdfExt = cvFile.name.toLowerCase().endsWith(".pdf");
      if (!isPdfMime || !isPdfExt) {
        return { error: "Format berkas tidak valid! CV wajib berformat PDF (.pdf)." };
      }

      // 2. Validasi ukuran maksimal 2 MB (2 * 1024 * 1024 bytes)
      const MAX_SIZE = 2 * 1024 * 1024;
      if (cvFile.size > MAX_SIZE) {
        return { error: "Ukuran file CV terlalu besar! Maksimal ukuran file adalah 2 MB." };
      }

      // 3. Simpan berkas fisik ke folder public/uploads/cv/
      const uploadDir = path.join(process.cwd(), "public", "uploads", "cv");
      await mkdir(uploadDir, { recursive: true });

      const uniqueFileName = `cv_${session.id}_${Date.now()}.pdf`;
      const filePath = path.join(uploadDir, uniqueFileName);

      const bytes = await cvFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await writeFile(filePath, buffer);

      cvUrl = `/uploads/cv/${uniqueFileName}`;
    }

    // Wajib memiliki CV (baik yang baru diunggah maupun yang sudah ada sebelumnya)
    if (!cvUrl) {
      return { error: "Silakan unggah berkas CV Anda dalam format PDF (Maks. 2 MB)." };
    }

    // Simpan atau perbarui data ke tabel student_profiles
    await prisma.studentProfile.upsert({
      where: { userId: session.id },
      update: {
        nim,
        jurusan,
        semester,
        skills,
        bio,
        cvUrl,
      },
      create: {
        userId: session.id,
        nim,
        jurusan,
        semester,
        skills,
        bio,
        cvUrl,
      },
    });

    revalidatePath("/dashboard/mahasiswa/profile");
    revalidatePath("/dashboard/mahasiswa");

    return { success: "Profil akademik dan berkas CV berhasil disimpan!" };
  } catch {
    return { error: "Terjadi kesalahan saat menyimpan profil atau mengunggah CV." };
  }
}