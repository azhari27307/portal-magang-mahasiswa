// File: proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const sessionCookie = request.cookies.get("portal_session");
  const { pathname } = request.nextUrl;

  let userRole: string | null = null;
  if (sessionCookie?.value) {
    try {
      const parsed = JSON.parse(sessionCookie.value);
      userRole = parsed.role || null;
    } catch {
      userRole = null;
    }
  }

  // 1. Jika belum login dan mencoba mengakses halaman /dashboard/*
  if (pathname.startsWith("/dashboard") && !userRole) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 2. Jika sudah login dan membuka /login atau /register, arahkan ke dashboard masing-masing
  if ((pathname.startsWith("/login") || pathname.startsWith("/register")) && userRole) {
    const dest =
      userRole === "PERUSAHAAN" ? "/dashboard/perusahaan" : "/dashboard/mahasiswa";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  // 3. Pengaturan akses berbasis peran (Role-Based Access Control)
  if (pathname === "/dashboard" && userRole) {
    const dest =
      userRole === "PERUSAHAAN" ? "/dashboard/perusahaan" : "/dashboard/mahasiswa";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  if (pathname.startsWith("/dashboard/perusahaan") && userRole !== "PERUSAHAAN") {
    return NextResponse.redirect(new URL("/dashboard/mahasiswa", request.url));
  }

  if (pathname.startsWith("/dashboard/mahasiswa") && userRole !== "MAHASISWA") {
    return NextResponse.redirect(new URL("/dashboard/perusahaan", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};