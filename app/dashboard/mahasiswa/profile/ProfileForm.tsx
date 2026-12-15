// File: app/dashboard/mahasiswa/profile/ProfileForm.tsx
"use client";

import { useActionState } from "react";
import { saveProfileAction } from "@/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertCircle, CheckCircle2, FileText, ExternalLink } from "lucide-react";

type ProfileData = {
  nim: string;
  jurusan: string;
  semester: number;
  skills: string | null;
  bio: string | null;
  cvUrl: string | null;
} | null;

export default function ProfileForm({
  userName,
  userEmail,
  initialProfile,
}: {
  userName: string;
  userEmail: string;
  initialProfile: ProfileData;
}) {
  const [state, formAction, isPending] = useActionState(saveProfileAction, undefined);

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl text-slate-900">
          Profil Akademik & Berkas CV
        </CardTitle>
        <CardDescription>
          Lengkapi data akademik dan unggah CV terbaru Anda (format PDF, maks. 2 MB) sebelum melamar lowongan magang.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {state?.error && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{state.error}</span>
          </div>
        )}

        {state?.success && (
          <div className="mb-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{state.success}</span>
          </div>
        )}

        <form action={formAction} className="space-y-5">
          {/* Informasi Akun (Read-only) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div>
              <Label className="text-xs text-slate-500">Nama Lengkap</Label>
              <p className="font-semibold text-slate-800 text-sm mt-0.5">{userName}</p>
            </div>
            <div>
              <Label className="text-xs text-slate-500">Email Terdaftar</Label>
              <p className="font-semibold text-slate-800 text-sm mt-0.5">{userEmail}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="nim">NIM *</Label>
              <Input
                id="nim"
                name="nim"
                type="text"
                required
                defaultValue={initialProfile?.nim || ""}
                placeholder="Contoh: 2406107"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="jurusan">Program Studi *</Label>
              <Input
                id="jurusan"
                name="jurusan"
                type="text"
                required
                defaultValue={initialProfile?.jurusan || ""}
                placeholder="Contoh: Teknik Informatika"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="semester">Semester Saat Ini *</Label>
              <Input
                id="semester"
                name="semester"
                type="number"
                min={1}
                max={14}
                required
                defaultValue={initialProfile?.semester || 5}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="skills">Keahlian / Tech Stack</Label>
            <Input
              id="skills"
              name="skills"
              type="text"
              defaultValue={initialProfile?.skills || ""}
              placeholder="Contoh: Next.js, TypeScript, MySQL, UI/UX Design, Analisis Data"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bio">Ringkasan Diri Singkat</Label>
            <Textarea
              id="bio"
              name="bio"
              rows={3}
              defaultValue={initialProfile?.bio || ""}
              placeholder="Ceritakan minat karier, pengalaman proyek, atau tujuan magang Anda..."
            />
          </div>

          {/* Unggah Berkas CV PDF */}
          <div className="space-y-2 pt-2 border-t border-slate-200">
            <Label htmlFor="cv">
              Unggah Berkas CV (Wajib PDF, Maks. 2 MB) {initialProfile?.cvUrl ? "(Opsional jika tidak diganti)" : "*"}
            </Label>
            <Input
              id="cv"
              name="cv"
              type="file"
              accept=".pdf,application/pdf"
              required={!initialProfile?.cvUrl}
              className="cursor-pointer file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />

            {initialProfile?.cvUrl && (
              <div className="mt-2 p-3 rounded-lg bg-blue-50/70 border border-blue-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-blue-800">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span>CV Tersimpan saat ini</span>
                </div>
                <a
                  href={initialProfile.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                >
                  Lihat / Unduh PDF
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={isPending}
              className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
            >
              {isPending ? "Menyimpan Profil..." : "Simpan Profil & CV"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}