// File: app/dashboard/perusahaan/pelamar/[id]/ApplicantStatusSelect.tsx
"use client";

import { useState, useTransition } from "react";
import { updateApplicationStatusAction } from "@/actions/application";
import { Badge } from "@/components/ui/badge";

const STATUS_OPTIONS = [
  "Terkirim",
  "Direview",
  "Wawancara",
  "Diterima",
  "Ditolak",
];

export function getStatusBadgeStyle(status: string) {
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

export default function ApplicantStatusSelect({
  applicationId,
  internshipId,
  currentStatus,
}: {
  applicationId: number;
  internshipId: number;
  currentStatus: string;
}) {
  const [status, setStatus] = useState(currentStatus);
  const [isPending, startTransition] = useTransition();

  const handleChange = (newStatus: string) => {
    setStatus(newStatus);
    startTransition(async () => {
      const res = await updateApplicationStatusAction(
        applicationId,
        newStatus,
        internshipId
      );
      if (res?.error) {
        alert(res.error);
        setStatus(currentStatus);
      }
    });
  };

  return (
    <div className="flex items-center gap-2">
      <Badge className={getStatusBadgeStyle(status)}>{status}</Badge>
      <select
        value={status}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.value)}
        aria-label="Ubah status lamaran"
        className="h-8 px-2.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 cursor-pointer"
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}