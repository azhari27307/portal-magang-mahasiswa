// File: app/dashboard/perusahaan/pelamar/[id]/page.tsx
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import ApplicantStatusSelect from "./ApplicantStatusSelect";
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
import { ArrowLeft, FileText, ExternalLink, Users } from "lucide-react";

export default async function DaftarPelamarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session || session.role !== "PERUSAHAAN") {
    redirect("/login");
  }

  const { id } = await params;
  const internshipId = Number(id);
  if (isNaN(internshipId)) {
    notFound();
  }

  // Ambil data lowongan milik perusahaan yang sedang login beserta daftar pelamarnya
  const internship = await prisma.internship.findFirst({
    where: {
      id: internshipId,
      companyId: session.id,
    },
    include: {
      applications: {
        orderBy: { appliedAt: "desc" },
        include: {
          student: {
            select: {
              id: true,
              name: true,
              email: true,
              studentProfile: true,
            },
          },
        },
      },
    },
  });

  if (!internship) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <Link href="/dashboard/perusahaan">
            <Button variant="outline" size="sm" className="cursor-pointer">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Kembali ke Dashboard Perusahaan
            </Button>
          </Link>
        </div>

        {/* Kartu Ringkasan Lowongan */}
        <Card className="shadow-sm">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Badge variant="secondary" className="mb-2">
                  {internship.kategori}
                </Badge>
                <CardTitle className="text-2xl font-bold text-slate-900">
                  Daftar Pelamar: {internship.posisi}
                </CardTitle>
                <CardDescription className="mt-1">
                  Lokasi: {internship.lokasi} &bull; Durasi: {internship.durasi}
                </CardDescription>
              </div>
              <div className="px-4 py-2.5 rounded-lg bg-blue-50 border border-blue-200 flex items-center gap-2 text-blue-800">
                <Users className="w-4 h-4" />
                <span className="text-sm font-bold">
                  {internship.applications.length} Total Pelamar
                </span>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Tabel Daftar Pelamar */}
        <Card className="shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-100/80">
                  <TableHead className="w-12 text-center">No</TableHead>
                  <TableHead>Identitas Mahasiswa</TableHead>
                  <TableHead>Akademik & Keahlian</TableHead>
                  <TableHead>Tanggal Lamar</TableHead>
                  <TableHead>Berkas CV</TableHead>
                  <TableHead>Status Seleksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {internship.applications.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-10 text-slate-500 text-sm"
                    >
                      Belum ada mahasiswa yang melamar pada posisi ini.
                    </TableCell>
                  </TableRow>
                ) : (
                  internship.applications.map((app, idx) => {
                    const prof = app.student.studentProfile;
                    return (
                      <TableRow key={app.id}>
                        <TableCell className="text-center font-medium">
                          {idx + 1}
                        </TableCell>
                        <TableCell>
                          <p className="font-semibold text-slate-900">
                            {app.student.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {app.student.email}
                          </p>
                          {prof?.nim && (
                            <p className="text-xs font-medium text-slate-700 mt-0.5">
                              NIM: {prof.nim}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="max-w-xs">
                          {prof ? (
                            <div className="space-y-1 text-xs">
                              <p className="font-medium text-slate-800">
                                {prof.jurusan} (Semester {prof.semester})
                              </p>
                              <p className="text-slate-500 line-clamp-2">
                                Keahlian: {prof.skills || "-"}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">
                              Profil belum dilengkapi
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-slate-600">
                          {new Date(app.appliedAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </TableCell>
                        <TableCell>
                          {prof?.cvUrl ? (
                            <a
                              href={prof.cvUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Lihat CV
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-xs text-red-500">
                              Tidak ada CV
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <ApplicantStatusSelect
                            applicationId={app.id}
                            internshipId={internship.id}
                            currentStatus={app.status}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}