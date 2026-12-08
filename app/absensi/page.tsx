"use client";

import React, { useEffect, useState } from "react";

export default function AbsensiPage() {
  const [memberId, setMemberId] = useState("");
  const [fullName, setFullName] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const todayWib = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Jakarta",
    });
    setSessionDate(todayWib);
  }, []);

  const handleAbsensiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/absensi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: memberId.trim().toUpperCase(),
          fullName: fullName.trim(),
          sessionDate,
          notes: notes.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.ok) {
        setSubmitSuccess(
          data.message || "Kehadiran berhasil dicatat ke database absensi."
        );
        setMemberId("");
        setFullName("");
        setNotes("");
      } else {
        setSubmitError(
          data.error || "Gagal mencatat absensi. Periksa ID Member atau nama Anda."
        );
      }
    } catch {
      setSubmitError("Terjadi gangguan jaringan saat mengirim data absensi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-5">
        <div className="space-y-1">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600">
            JavaRobotik Community
          </span>
          <h1 className="text-xl font-extrabold text-slate-900">
            Absensi Pertemuan Kelas
          </h1>
          <p className="text-xs text-slate-500">
            Isi ID Member dan nama lengkap Anda untuk mencatat kehadiran sesi hari ini.
          </p>
        </div>

        <form onSubmit={handleAbsensiSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ID Member JRC
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: JRC-2026-0001"
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-medium text-slate-900 uppercase focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Lengkap Member
            </label>
            <input
              type="text"
              required
              placeholder="Masukkan nama sesuai pendaftaran"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tanggal Pertemuan
            </label>
            <input
              type="date"
              required
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Catatan (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: Hadir tepat waktu / Ambil Starter Kit"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          {submitError && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
              {submitError}
            </p>
          )}

          {submitSuccess && (
            <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
              {submitSuccess}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs cursor-pointer"
          >
            {isSubmitting ? "Menyimpan Kehadiran..." : "Kirim Absensi Kehadiran"}
          </button>
        </form>
      </div>
    </main>
  );
}