// File: app/internships/[id]/ApplyButton.tsx
"use client";

import { useActionState } from "react";
import { applyInternshipAction } from "@/actions/application";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, Send, FileWarning } from "lucide-react";

type ApplyButtonProps = {
  internshipId: number;
  isLoggedIn: boolean;
  userRole: string | null;
  hasCompleteProfile: boolean;
  alreadyApplied: boolean;
  existingStatus?: string;
  isExpired: boolean;
};

export default function ApplyButton({
  internshipId,
  isLoggedIn,
  userRole,
  hasCompleteProfile,
  alreadyApplied,
  existingStatus,
  isExpired,
}: ApplyButtonProps) {
  const [state, formAction, isPending] = useActionState(
    applyInternshipAction,
    undefined
  );

  if (isExpired) {
    return (
      <div className="p-4 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 text-sm text-center font-medium">
        Pendaftaran untuk lowongan magang ini telah ditutup.
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-blue-900">
          Ingin melamar posisi magang ini? Silakan masuk menggunakan akun Mahasiswa.
        </p>
        <Link href="/login">
          <Button className="bg-blue-600 hover:bg-blue-700 cursor-pointer shrink-0">
            Login untuk Melamar
          </Button>
        </Link>
      </div>
    );
  }

  if (userRole === "PERUSAHAAN") {
    return (
      <div className="p-3.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 text-sm">
        Anda sedang masuk menggunakan akun <strong>Mitra Perusahaan</strong>. Hanya akun Mahasiswa yang dapat mengajukan lamaran.
      </div>
    );
  }

  if (alreadyApplied || state?.success) {
    return (
      <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>
            {state?.success ||
              `Anda sudah melamar pada lowongan ini (Status saat ini: ${existingStatus}).`}
          </span>
        </div>
        <Link href="/dashboard/mahasiswa">
          <Button variant="outline" size="sm" className="border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-100 cursor-pointer shrink-0">
            Lihat Riwayat Lamaran
          </Button>
        </Link>
      </div>
    );
  }

  if (!hasCompleteProfile) {
    return (
      <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <FileWarning className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-900">
            <p className="font-semibold">Profil & CV PDF Belum Lengkap</p>
            <p className="text-xs text-amber-700">
              Anda wajib melengkapi biodata akademik dan mengunggah CV PDF sebelum mengirim lamaran.
            </p>
          </div>
        </div>
        <Link href="/dashboard/mahasiswa/profile">
          <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shrink-0">
            Lengkapi Profil & CV
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {state?.error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <form action={formAction}>
        <input type="hidden" name="internshipId" value={internshipId} />
        <Button
          type="submit"
          disabled={isPending}
          size="lg"
          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 cursor-pointer"
        >
          <Send className="w-4 h-4 mr-2" />
          {isPending ? "Mengirim Lamaran..." : "Ajukan Lamaran Sekarang"}
        </Button>
      </form>
    </div>
  );
}