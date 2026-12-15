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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  UserCheck,
  AlertTriangle,
  FileText,
  Briefcase,
  LogOut,
  ExternalLink,
  Building2,
  MapPin,
} from "lucide-react";

function getStatusBadge(status: string) {
  switch (status) {
    case "Direview":
      return "bg-sky-100 text-sky-800 border-sky-200 hover:bg-sky-100";
    case "Wawancara":
      return "bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100";
    case "Diterima":
      return "bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100";
    case "Ditolak":
      return "bg-red-100 text-red-800 border-red-200 hover:bg-red-100";
    default: // "Terkirim"
      return "bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-100";
  }
}

export default async function MahasiswaDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "MAHASISWA") {
    redirect("/login");
  }

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.id },
  });

  const applications = await prisma.application.findMany({
    where: { studentId: session.id },
    orderBy: { appliedAt: "desc" },
    include: {
      internship: {
        include: {
          company: {
            select: { name: true },
          },
        },
      },
    },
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

        {/* Riwayat Status Lamaran Mahasiswa */}
        <Card className="shadow-sm overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg">
              Riwayat Lamaran Magang ({applications.length})
            </CardTitle>
            <CardDescription>
              Pantau perkembangan status seleksi lamaran yang telah Anda ajukan ke mitra perusahaan.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-100/80">
                  <TableHead className="w-12 text-center">No</TableHead>
                  <TableHead>Posisi Magang</TableHead>
                  <TableHead>Perusahaan & Lokasi</TableHead>
                  <TableHead>Tanggal Melamar</TableHead>
                  <TableHead>Status Seleksi</TableHead>
                  <TableHead className="text-right">Detail</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-10 text-slate-500 text-sm"
                    >
                      Anda belum mengajukan lamaran magang apa pun.{" "}
                      <Link href="/" className="text-blue-600 font-semibold hover:underline">
                        Cari lowongan sekarang
                      </Link>
                    </TableCell>
                  </TableRow>
                ) : (
                  applications.map((app, idx) => (
                    <TableRow key={app.id}>
                      <TableCell className="text-center font-medium">
                        {idx + 1}
                      </TableCell>
                      <TableCell>
                        <p className="font-semibold text-slate-900">
                          {app.internship.posisi}
                        </p>
                        <span className="text-xs text-slate-500">
                          {app.internship.kategori}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600 space-y-1">
                        <div className="flex items-center gap-1.5 font-medium text-slate-800">
                          <Building2 className="w-3.5 h-3.5 text-blue-600" />
                          <span>{app.internship.company.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{app.internship.lokasi}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">
                        {new Date(app.appliedAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(app.status)}>
                          {app.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/internships/${app.internshipId}`}>
                          <Button variant="outline" size="sm" className="text-xs cursor-pointer">
                            Lihat Lowongan
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}