// File: app/dashboard/perusahaan/InternshipManager.tsx
"use client";

import { useActionState, useState, useTransition } from "react";
import {
  createInternshipAction,
  updateInternshipAction,
  deleteInternshipAction,
} from "@/actions/internship";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Plus,
  Pencil,
  Trash2,
  Users,
  AlertCircle,
  CheckCircle2,
  MapPin,
  Clock,
  Calendar,
} from "lucide-react";

export type InternshipItem = {
  id: number;
  posisi: string;
  kategori: string;
  deskripsi: string;
  kualifikasi: string;
  lokasi: string;
  durasi: string;
  batasAkhir: string; // Format YYYY-MM-DD
  jumlahPelamar: number;
};

const KATEGORI_LIST = [
  "Web Development",
  "Mobile Development",
  "Data Science & AI",
  "UI/UX Design",
  "Jaringan & Keamanan Siber",
  "Digital Marketing",
  "Administrasi & Bisnis",
];

export default function InternshipManager({
  internships,
}: {
  internships: InternshipItem[];
}) {
  const [createState, createFormAction, isCreating] = useActionState(
    createInternshipAction,
    undefined
  );
  const [updateState, updateFormAction, isUpdating] = useActionState(
    updateInternshipAction,
    undefined
  );

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingItem, setEditingItem] = useState<InternshipItem | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const handleDelete = (id: number, posisi: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus lowongan "${posisi}"?`)) {
      return;
    }
    startDeleteTransition(async () => {
      await deleteInternshipAction(id);
    });
  };

  return (
    <div className="space-y-6">
      {/* Baris Tombol Tambah Lowongan & Notifikasi */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Daftar Lowongan Magang ({internships.length})
          </h2>
          <p className="text-xs text-slate-500">
            Kelola publikasi lowongan magang perusahaan Anda dan pantau jumlah pelamar.
          </p>
        </div>

        <Button
          onClick={() => setShowCreateForm((prev) => !prev)}
          className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
        >
          <Plus className="w-4 h-4 mr-2" />
          {showCreateForm ? "Tutup Form Lowongan" : "Buat Lowongan Baru"}
        </Button>
      </div>

      {createState?.success && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{createState.success}</span>
        </div>
      )}

      {/* Form Tambah Lowongan Baru */}
      {showCreateForm && (
        <Card className="border-blue-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg text-blue-900">
              Publikasikan Lowongan Magang Baru
            </CardTitle>
            <CardDescription>
              Lengkapi rincian posisi, kualifikasi, lokasi, durasi, dan batas akhir pendaftaran.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {createState?.error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{createState.error}</span>
              </div>
            )}

            <form action={createFormAction} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="posisi">Posisi Magang *</Label>
                  <Input
                    id="posisi"
                    name="posisi"
                    required
                    placeholder="Contoh: Frontend Web Developer Intern"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="kategori">Kategori Bidang *</Label>
                  <select
                    id="kategori"
                    name="kategori"
                    required
                    className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-- Pilih Kategori Bidang --</option>
                    {KATEGORI_LIST.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="lokasi">Lokasi Penempatan *</Label>
                  <Input
                    id="lokasi"
                    name="lokasi"
                    required
                    placeholder="Contoh: Bandung / Remote / Garut"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="durasi">Durasi Magang *</Label>
                  <Input
                    id="durasi"
                    name="durasi"
                    required
                    placeholder="Contoh: 3 Bulan / 6 Bulan"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="batasAkhir">Batas Akhir Pendaftaran *</Label>
                  <Input id="batasAkhir" name="batasAkhir" type="date" required />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="deskripsi">Deskripsi Pekerjaan *</Label>
                <Textarea
                  id="deskripsi"
                  name="deskripsi"
                  rows={3}
                  required
                  placeholder="Jelaskan tanggung jawab dan aktivitas utama mahasiswa selama magang..."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="kualifikasi">Kualifikasi / Persyaratan *</Label>
                <Textarea
                  id="kualifikasi"
                  name="kualifikasi"
                  rows={3}
                  required
                  placeholder="Contoh: Mahasiswa aktif semester 5+, menguasai HTML/CSS/JS, mampu bekerja dalam tim..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                  className="cursor-pointer"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isCreating}
                  className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
                >
                  {isCreating ? "Mempublikasikan..." : "Simpan & Publikasikan"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tabel Daftar Lowongan Perusahaan */}
      <Card className="shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-100/80">
                <TableHead className="w-12 text-center">No</TableHead>
                <TableHead>Posisi & Kategori</TableHead>
                <TableHead>Lokasi & Durasi</TableHead>
                <TableHead>Batas Akhir</TableHead>
                <TableHead className="text-center">Pelamar</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {internships.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-10 text-slate-500 text-sm"
                  >
                    Belum ada lowongan magang yang dipublikasikan. Klik tombol &ldquo;Buat Lowongan Baru&rdquo; untuk memulai.
                  </TableCell>
                </TableRow>
              ) : (
                internships.map((item, idx) => (
                  <TableRow key={item.id}>
                    <TableCell className="text-center font-medium">
                      {idx + 1}
                    </TableCell>
                    <TableCell>
                      <p className="font-semibold text-slate-900">{item.posisi}</p>
                      <Badge variant="secondary" className="mt-1 text-xs">
                        {item.kategori}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{item.lokasi}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{item.durasi}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {new Date(item.batasAkhir).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Link href={`/dashboard/perusahaan/pelamar/${item.id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-xs cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                          {item.jumlahPelamar} Pelamar
                        </Button>
                      </Link>
                    </TableCell>
                    <TableCell className="text-right space-x-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingItem(item)}
                        className="cursor-pointer"
                        title="Edit Lowongan"
                      >
                        <Pencil className="w-3.5 h-3.5 text-sky-600" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isDeleting}
                        onClick={() => handleDelete(item.id, item.posisi)}
                        className="cursor-pointer hover:bg-red-50"
                        title="Hapus Lowongan"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-600" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal Dialog Edit Lowongan */}
      <Dialog
        open={Boolean(editingItem)}
        onOpenChange={(open) => {
          if (!open) setEditingItem(null);
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Lowongan Magang</DialogTitle>
            <DialogDescription>
              Perbarui rincian informasi lowongan magang Anda.
            </DialogDescription>
          </DialogHeader>

          {updateState?.error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{updateState.error}</span>
            </div>
          )}

          {updateState?.success && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{updateState.success}</span>
            </div>
          )}

          {editingItem && (
            <form action={updateFormAction} className="space-y-4">
              <input type="hidden" name="id" value={editingItem.id} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-posisi">Posisi Magang *</Label>
                  <Input
                    id="edit-posisi"
                    name="posisi"
                    required
                    defaultValue={editingItem.posisi}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-kategori">Kategori Bidang *</Label>
                  <select
                    id="edit-kategori"
                    name="kategori"
                    required
                    defaultValue={editingItem.kategori}
                    className="w-full h-9 px-3 rounded-md border border-slate-200 bg-white text-sm text-slate-900"
                  >
                    {KATEGORI_LIST.map((kat) => (
                      <option key={kat} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-lokasi">Lokasi *</Label>
                  <Input
                    id="edit-lokasi"
                    name="lokasi"
                    required
                    defaultValue={editingItem.lokasi}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-durasi">Durasi *</Label>
                  <Input
                    id="edit-durasi"
                    name="durasi"
                    required
                    defaultValue={editingItem.durasi}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-batasAkhir">Batas Akhir *</Label>
                  <Input
                    id="edit-batasAkhir"
                    name="batasAkhir"
                    type="date"
                    required
                    defaultValue={editingItem.batasAkhir}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-deskripsi">Deskripsi Pekerjaan *</Label>
                <Textarea
                  id="edit-deskripsi"
                  name="deskripsi"
                  rows={3}
                  required
                  defaultValue={editingItem.deskripsi}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-kualifikasi">Kualifikasi *</Label>
                <Textarea
                  id="edit-kualifikasi"
                  name="kualifikasi"
                  rows={3}
                  required
                  defaultValue={editingItem.kualifikasi}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingItem(null)}
                  className="cursor-pointer"
                >
                  Tutup
                </Button>
                <Button
                  type="submit"
                  disabled={isUpdating}
                  className="bg-blue-600 hover:bg-blue-700 cursor-pointer"
                >
                  {isUpdating ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}