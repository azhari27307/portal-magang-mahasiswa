// File: app/page.tsx
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Briefcase,
  Search,
  MapPin,
  Clock,
  Calendar,
  Building2,
  ArrowRight,
  LayoutDashboard,
} from "lucide-react";

const KATEGORI_LIST = [
  "Web Development",
  "Mobile Development",
  "Data Science & AI",
  "UI/UX Design",
  "Jaringan & Keamanan Siber",
  "Digital Marketing",
  "Administrasi & Bisnis",
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; lokasi?: string; kategori?: string }>;
}) {
  const session = await getSession();
  const resolvedParams = await searchParams;

  const q = resolvedParams.q?.trim() || "";
  const lokasi = resolvedParams.lokasi?.trim() || "";
  const kategori = resolvedParams.kategori?.trim() || "";

  // Query database dengan filter pencarian dinamis
  const internships = await prisma.internship.findMany({
    where: {
      AND: [
        q
          ? {
              OR: [
                { posisi: { contains: q } },
                { deskripsi: { contains: q } },
                { company: { name: { contains: q } } },
              ],
            }
          : {},
        lokasi ? { lokasi: { contains: lokasi } } : {},
        kategori ? { kategori } : {},
      ],
    },
    orderBy: { createdAt: "desc" },
    include: {
      company: {
        select: { name: true },
      },
    },
  });

  const dashboardHref =
    session?.role === "PERUSAHAAN"
      ? "/dashboard/perusahaan"
      : "/dashboard/mahasiswa";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Navbar Utama */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-slate-900">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
            <span>
              Magang<span className="text-blue-600">Kampus</span>
            </span>
          </Link>

          <nav className="flex items-center gap-2.5">
            {session ? (
              <Link href={dashboardHref}>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700 cursor-pointer">
                  <LayoutDashboard className="w-4 h-4 mr-2" />
                  Dashboard ({session.role === "PERUSAHAAN" ? "Perusahaan" : "Mahasiswa"})
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="outline" size="sm" className="cursor-pointer">
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 cursor-pointer">
                    Daftar Akun
                  </Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section & Form Pencarian / Filter */}
      <section className="bg-gradient-to-b from-blue-950 via-blue-900 to-slate-900 text-white py-14 px-4">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <Badge className="bg-blue-500/20 text-blue-200 border-blue-400/30 hover:bg-blue-500/20">
            PORTAL LOWONGAN MAGANG & KARIER MAHASISWA
          </Badge>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Temukan Peluang Magang Terbaik Sesuai Bidang Keahlianmu
          </h1>
          <p className="text-blue-100/80 max-w-2xl mx-auto text-sm md:text-base">
            Platform penghubung resmi antara mitra perusahaan penyedia magang dengan mahasiswa tingkat akhir untuk pengalaman kerja nyata.
          </p>

          {/* Form Pencarian & Filter (Kata Kunci, Lokasi, Kategori Bidang) */}
          <form
            method="GET"
            action="/"
            className="mt-8 bg-white p-3 rounded-xl shadow-lg grid grid-cols-1 md:grid-cols-12 gap-2.5 text-slate-900 text-left"
          >
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                type="text"
                name="q"
                defaultValue={q}
                placeholder="Cari posisi atau perusahaan..."
                className="pl-9 border-slate-200"
              />
            </div>

            <div className="md:col-span-3 relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                type="text"
                name="lokasi"
                defaultValue={lokasi}
                placeholder="Filter lokasi (mis: Bandung)"
                className="pl-9 border-slate-200"
              />
            </div>

            <div className="md:col-span-3">
              <select
                name="kategori"
                defaultValue={kategori}
                className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Semua Kategori Bidang</option>
                {KATEGORI_LIST.map((kat) => (
                  <option key={kat} value={kat}>
                    {kat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex gap-1.5">
              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 cursor-pointer"
              >
                Cari
              </Button>
              {(q || lokasi || kategori) && (
                <Link href="/">
                  <Button type="button" variant="outline" className="cursor-pointer">
                    Reset
                  </Button>
                </Link>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* Daftar Kartu Lowongan Magang */}
      <main className="max-w-6xl w-full mx-auto px-4 py-10 flex-1 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Lowongan Magang Tersedia ({internships.length})
            </h2>
            {(q || lokasi || kategori) && (
              <p className="text-xs text-slate-500 mt-0.5">
                Menampilkan hasil filter
                {q ? ` kata kunci "${q}"` : ""}
                {lokasi ? ` • lokasi "${lokasi}"` : ""}
                {kategori ? ` • bidang "${kategori}"` : ""}
              </p>
            )}
          </div>
        </div>

        {internships.length === 0 ? (
          <Card className="p-10 text-center">
            <p className="text-slate-600 font-medium">
              Tidak ada lowongan magang yang sesuai dengan kriteria pencarian Anda.
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Coba ubah kata kunci pencarian, lokasi, atau reset filter kategori.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {internships.map((item) => (
              <Card
                key={item.id}
                className="flex flex-col justify-between hover:border-blue-300 hover:shadow-md transition-all"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge variant="secondary" className="text-xs font-medium">
                      {item.kategori}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg font-bold text-slate-900 line-clamp-1">
                    {item.posisi}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-1.5 text-slate-600 font-medium">
                    <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate">{item.company.name}</span>
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 text-xs text-slate-600">
                  <p className="line-clamp-2 text-slate-500 leading-relaxed">
                    {item.deskripsi}
                  </p>

                  <div className="pt-2 border-t border-slate-100 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{item.lokasi}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>Durasi: {item.durasi}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        Batas Daftar:{" "}
                        {new Date(item.batasAkhir).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="pt-2">
                  <Link href={`/internships/${item.id}`} className="w-full">
                    <Button
                      variant="outline"
                      className="w-full justify-between border-blue-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
                    >
                      <span>Lihat Detail & Lamar</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 px-4 text-center text-xs text-slate-500">
        &copy; 2026 Portal Lowongan Magang & Karier Mahasiswa — Praktikum Pemrograman Web
      </footer>
    </div>
  );
}