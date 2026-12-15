// File: app/internships/[id]/page.tsx
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { notFound } from "next/navigation";
import Link from "next/link";
import ApplyButton from "./ApplyButton";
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
  ArrowLeft,
  Building2,
  MapPin,
  Clock,
  Calendar,
  Briefcase,
} from "lucide-react";

export default async function InternshipDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const internshipId = Number(id);

  if (isNaN(internshipId)) {
    notFound();
  }

  const internship = await prisma.internship.findUnique({
    where: { id: internshipId },
    include: {
      company: {
        select: { name: true, email: true },
      },
    },
  });

  if (!internship) {
    notFound();
  }

  const session = await getSession();
  let hasCompleteProfile = false;
  let alreadyApplied = false;
  let existingStatus: string | undefined = undefined;

  if (session && session.role === "MAHASISWA") {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: session.id },
    });
    hasCompleteProfile = Boolean(profile && profile.cvUrl);

    const existingApp = await prisma.application.findUnique({
      where: {
        internshipId_studentId: {
          internshipId: internship.id,
          studentId: session.id,
        },
      },
    });

    if (existingApp) {
      alreadyApplied = true;
      existingStatus = existingApp.status;
    }
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isExpired = new Date(internship.batasAkhir) < today;

  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <Link href="/">
            <Button variant="outline" size="sm" className="cursor-pointer">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Kembali ke Daftar Lowongan
            </Button>
          </Link>
        </div>

        <Card className="shadow-sm">
          <CardHeader className="border-b border-slate-100 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                {internship.kategori}
              </Badge>
              <span className="text-xs text-slate-500">
                Dipublikasikan{" "}
                {new Date(internship.createdAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>

            <CardTitle className="text-2xl md:text-3xl font-bold text-slate-900">
              {internship.posisi}
            </CardTitle>

            <CardDescription className="flex items-center gap-2 text-base font-medium text-slate-700 pt-1">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>{internship.company.name}</span>
            </CardDescription>

            {/* Metadata Lokasi, Durasi, Batas Akhir */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-sm">
                <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Lokasi</p>
                  <p className="font-semibold text-slate-800">{internship.lokasi}</p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-sm">
                <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Durasi Magang</p>
                  <p className="font-semibold text-slate-800">{internship.durasi}</p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-sm">
                <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Batas Akhir Daftar</p>
                  <p className="font-semibold text-slate-800">
                    {new Date(internship.batasAkhir).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-6 space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-blue-600" />
                Deskripsi Pekerjaan
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {internship.deskripsi}
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">
                Kualifikasi & Persyaratan
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {internship.kualifikasi}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <ApplyButton
                internshipId={internship.id}
                isLoggedIn={Boolean(session)}
                userRole={session?.role || null}
                hasCompleteProfile={hasCompleteProfile}
                alreadyApplied={alreadyApplied}
                existingStatus={existingStatus}
                isExpired={isExpired}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}