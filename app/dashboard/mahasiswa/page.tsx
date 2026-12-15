// File: app/dashboard/mahasiswa/page.tsx
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { logoutAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  UserCheck,
  AlertTriangle,
  FileText,
  Briefcase,
  LogOut,
  ExternalLink,
} from "lucide-react";

export default async function MahasiswaDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "MAHASISWA") {
    redirect("/login");
  }

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.id },
  });

  const isProfileComplete = Boolean(profile && profile.cvUrl);

  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header Dashboard */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 mb-2">
              DASHBOARD MAHASISWA
            </Badge>
            <h1 className="text-2xl font-bold text-slate-900">
              Halo, {session.name}
            </h1>
            <p className="text-sm text-slate-500">{session.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/">
              <Button variant="outline" size="sm" className="cursor-pointer">
                <Briefcase className="w-4 h-4 mr-2" />
                Eksplorasi Lowongan
              </Button>
            </Link>
            <Link href="/dashboard/mahasiswa/profile">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 cursor-pointer">
                <UserCheck className="w-4 h-4 mr-2" />
                Kelola Profil & CV
              </Button>
            </Link>
            <form action={logoutAction}>
              <Button variant="destructive" size="sm" type="submit" className="cursor-pointer">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </form>
          </div>
        </div>

        {/* Status Kelengkapan Profil & CV */}
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Status Profil Akademik & CV</CardTitle>
            <CardDescription>
              Pastikan profil dan CV PDF Anda sudah terunggah agar dapat melamar posisi magang.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isProfileComplete && profile ? (
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-semibold text-emerald-800 text-sm">
                    Profil Lengkap — NIM: {profile.nim} ({profile.jurusan}, Semester {profile.semester})
                  </p>
                  <p className="text-xs text-emerald-700">
                    Keahlian: {profile.skills || "Belum dicantumkan"}
                  </p>
                </div>
                {profile.cvUrl && (
                  <a
                    href={profile.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-emerald-300 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 shrink-0"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Buka CV PDF
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-amber-900 text-sm">
                      Profil Akademik & CV Belum Lengkap
                    </p>
                    <p className="text-xs text-amber-700">
                      Anda belum melengkapi NIM, Program Studi, atau mengunggah berkas CV berformat PDF.
                    </p>
                  </div>
                </div>
                <Link href="/dashboard/mahasiswa/profile" className="shrink-0">
                  <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white cursor-pointer">
                    Lengkapi Sekarang
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}