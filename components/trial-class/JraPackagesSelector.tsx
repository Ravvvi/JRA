"use client";

import React from "react";
import Link from "next/link";
import {
  PROGRAM_PACKAGES,
  ProgramCategory,
  ProgramPackage,
} from "../../data/trialPackages";

interface JraPackageSelectorProps {
  selectedCategory: ProgramCategory;
  onSelectCategory: (cat: ProgramCategory) => void;
  selectedPackageId: ProgramPackage["id"];
  onSelectPackage: (pkgId: ProgramPackage["id"]) => void;
  onOpenCheckout: () => void;
}

export default function JraPackageSelector({
  selectedCategory,
  onSelectCategory,
  selectedPackageId,
  onSelectPackage,
  onOpenCheckout,
}: JraPackageSelectorProps) {
  const activePackage =
    PROGRAM_PACKAGES.find((p) => p.id === selectedPackageId) ||
    PROGRAM_PACKAGES[1];

  // switch category handler
  const handleCategoryChange = (cat: ProgramCategory) => {
    onSelectCategory(cat);
    if (cat === "komunitas") {
      onSelectPackage("komunitas-premium");
    } else {
      onSelectPackage("private-home");
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
      {/* category & sub-package selector */}
      <div className="p-6 sm:p-8 border-b border-slate-200 bg-slate-50/60">
        <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          1. Pilih Kategori Program Belajar
        </span>

        {/* category cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => handleCategoryChange("komunitas")}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
              selectedCategory === "komunitas"
                ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-slate-900 text-base">
                Kelas Komunitas (Cafe)
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                Reg. Awal Rp 100.000
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Belajar santai setiap hari Minggu di cafe partner. Tersedia paket Basic (Rp 50.000) & Premium (Rp 500.000).
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleCategoryChange("private")}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
              selectedCategory === "private"
                ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-slate-900 text-base">
                Private Course (Ke Rumah)
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                1-on-1 Home
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Coach datang langsung ke rumah siswa dengan jadwal fleksibel (Rp 250.000 / sesi).
            </p>
          </button>
        </div>

        {/* community sub-package tabs */}
        {selectedCategory === "komunitas" && (
          <div className="mt-5 pt-5 border-t border-slate-200/80">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              2. Pilih Paket Komunitas (Setelah Registrasi Awal Rp 100.000)
            </span>
            <div className="inline-flex flex-wrap rounded-xl bg-slate-200/75 p-1 gap-1">
              <button
                type="button"
                onClick={() => onSelectPackage("komunitas-basic")}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  selectedPackageId === "komunitas-basic"
                    ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Basic — Rp 50.000 / pertemuan
              </button>
              <button
                type="button"
                onClick={() => onSelectPackage("komunitas-premium")}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  selectedPackageId === "komunitas-premium"
                    ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Premium — Rp 500.000 / pertemuan
              </button>
            </div>
          </div>
        )}
      </div>

      {/* split details & benefits */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* left column */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:border-r border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                {activePackage.title}
              </h2>
              {activePackage.badge && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                  {activePackage.badge}
                </span>
              )}
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              {activePackage.description}
            </p>

            {/* pricing breakdown box */}
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 mb-6 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-700 block">
                    Registrasi Awal & Starter Kit
                  </span>
                  <span className="text-xs text-slate-500">
                    Include Kaos JRA + ID Card Member (Ambil di Cafe)
                  </span>
                </div>
                <span className="text-xl font-extrabold text-slate-900">
                  {activePackage.registrationFee}
                </span>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                    Biaya Pertemuan
                  </span>
                  <span className="text-xs text-slate-500">
                    {selectedCategory === "komunitas"
                      ? "Absensi & pembayaran saat sesi berlangsung"
                      : "Pembayaran per sesi jadwal privat"}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-extrabold text-slate-900">
                    {activePackage.sessionPrice}
                  </span>
                  <span className="text-xs text-slate-500 font-medium ml-1">
                    {activePackage.sessionUnit}
                  </span>
                </div>
              </div>
            </div>

            {/* hp notification info */}
            <div className="mb-6 rounded-xl bg-blue-50/70 border border-blue-100 p-3.5 text-xs text-blue-900 leading-relaxed">
              <strong>Notifikasi Jadwal & Lokasi ke HP Anda:</strong> Setelah pendaftaran & konfirmasi pembayaran selesai, informasi lokasi cafe untuk pertemuan <strong>hari Minggu berikutnya</strong> akan langsung dikirimkan ke nomor WhatsApp/HP Anda.
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenCheckout}
            className="w-full py-3.5 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-semibold text-sm transition-colors shadow-sm cursor-pointer"
          >
            Daftar Akun & Program Sekarang →
          </button>
        </div>

        {/* right column benefits */}
        <div className="lg:col-span-5 p-6 sm:p-8 bg-slate-50/40 flex flex-col justify-between border-t lg:border-t-0 border-slate-200">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-5">
              Fasilitas yang Anda Dapatkan
            </h3>

            <ul className="space-y-3.5">
              {activePackage.benefits.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm">
                  {item.included ? (
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                      ✓
                    </span>
                  ) : (
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200/70 text-slate-400 text-xs">
                      ✕
                    </span>
                  )}
                  <span
                    className={
                      item.included
                        ? "text-slate-800 font-medium"
                        : "text-slate-400 line-through"
                    }
                  >
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 p-4 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900 leading-relaxed">
            <strong>Sistem Absensi di Cafe:</strong> Saat hadir offline di cafe, cukup{" "}
            <strong>scan QR Code meja JRA</strong> lalu masukkan akun member JRA Anda untuk absensi dan pencatatan sesi (Basic Rp 50.000 / Premium Rp 500.000).{" "}
            <Link
              href="/absensi"
              className="underline font-bold text-amber-950 ml-1"
            >
              Buka Halaman Absensi →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}