// File: lib/session.ts
import { cookies } from "next/headers";

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: "MAHASISWA" | "PERUSAHAAN";
  loginAt: string;
};

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("portal_session");

  if (!sessionCookie?.value) {
    return null;
  }

  try {
    return JSON.parse(sessionCookie.value) as SessionUser;
  } catch {
    return null;
  }
}