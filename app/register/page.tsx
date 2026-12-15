// File: app/register/page.tsx
"use client";

import { useActionState } from "react";
import { registerAction } from "@/actions/auth";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GraduationCap, Building2, AlertCircle } from "lucide-react";

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerAction, undefined);

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-slate-900">
            Buat Akun Baru
          </CardTitle>
          <CardDescription>
            Pilih peran Anda sebagai Mahasiswa pencari magang atau Mitra Perusahaan.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {state?.error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{state.error}</span>
            </div>
          )}

          <form action={formAction} className="space-y-4">
            {/* Pilihan Peran Pengguna */}
            <div className="space-y-2">
              <Label>Daftar Sebagai</Label>
              <div className="grid grid-cols-2 gap-3">
                <label className="cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value="MAHASISWA"
                    defaultChecked
                    className="peer sr-only"
                  />
                  <div className="flex flex-col items-center justify-center p-3 rounded-lg border-2 border-slate-200 bg-white text-slate-600 peer-checked:border-blue-600 peer-checked:bg-blue-50/50 peer-checked:text-blue-700 transition-all">
                    <GraduationCap className="w-6 h-6 mb-1" />
                    <span className="text-sm font-semibold">Mahasiswa</span>
                  </div>
                </label>

                <label className="cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value="PERUSAHAAN"
                    className="peer sr-only"
                  />
                  <div className="flex flex-col items-center justify-center p-3 rounded-lg border-2 border-slate-200 bg-white text-slate-600 peer-checked:border-blue-600 peer-checked:bg-blue-50/50 peer-checked:text-blue-700 transition-all">
                    <Building2 className="w-6 h-6 mb-1" />
                    <span className="text-sm font-semibold">Perusahaan</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="name">Nama Lengkap / Nama Perusahaan</Label>
              <Input
                id="name"
                name="name"
                type="text"
                required
                placeholder="Contoh: Azhari Ahmad / PT Teknologi Nusantara"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Alamat Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder="nama@email.com"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password (Min. 6 Karakter)</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                placeholder="••••••••"
              />
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="w-full bg-blue-600 hover:bg-blue-700 cursor-pointer"
            >
              {isPending ? "Mendaftarkan Akun..." : "Daftar Sekarang"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col space-y-2 text-center text-sm text-slate-600">
          <p>
            Sudah punya akun?{" "}
            <Link href="/login" className="text-blue-600 font-semibold hover:underline">
              Login di sini
            </Link>
          </p>
          <Link href="/" className="text-slate-500 hover:underline text-xs">
            &larr; Kembali ke Beranda
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}