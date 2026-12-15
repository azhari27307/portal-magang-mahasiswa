// File: app/dashboard/perusahaan/page.tsx
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { logoutAction } from "@/actions/auth";
import InternshipManager from "./InternshipManager";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Briefcase, LogOut } from "lucide-react";

export default async function PerusahaanDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "PERUSAHAAN") {
    redirect("/login");
  }

  const rawInternships = await prisma.internship.findMany({
    where: { companyId: session.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { applications: true },
      },
    },
  });

  const formattedInternships = rawInternships.map((item) => ({
    id: item.id,
    posisi: item.posisi,
    kategori: item.kategori,
    deskripsi: item.deskripsi,
    kualifikasi: item.kualifikasi,
    lokasi: item.lokasi,
    durasi: item.durasi,
    batasAkhir: item.batasAkhir.toISOString().split("T")[0],
    jumlahPelamar: item._count.applications,
  }));

  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Dashboard Perusahaan */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 mb-2">
              DASHBOARD MITRA PERUSAHAAN
            </Badge>
            <h1 className="text-2xl font-bold text-slate-900">{session.name}</h1>
            <p className="text-sm text-slate-500">{session.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/">
              <Button variant="outline" size="sm" className="cursor-pointer">
                <Briefcase className="w-4 h-4 mr-2" />
                Lihat Halaman Publik
              </Button>
            </Link>
            <form action={logoutAction}>
              <Button
                variant="destructive"
                size="sm"
                type="submit"
                className="cursor-pointer"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </form>
          </div>
        </div>

        {/* Komponen CRUD Lowongan */}
        <InternshipManager internships={formattedInternships} />
      </div>
    </main>
  );
}