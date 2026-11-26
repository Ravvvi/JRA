"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { JraMemberRecord, verifyMemberLogin } from "../../data/memberStore";

// qr table access token
const QR_ACCESS_TOKEN = "jra-cafe-2026";

function AbsensiGateContent() {
  const searchParams = useSearchParams();

  // qr validation state
  const [hasQrAccess, setHasQrAccess] = useState<boolean | null>(null);

  // login & session state
  const [accountInput, setAccountInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [sessionTier, setSessionTier] = useState<"basic" | "premium">("basic");
  const [errorMsg, setErrorMsg] = useState("");
  const [checkedInMember, setCheckedInMember] =
    useState<JraMemberRecord | null>(null);

  // validate qr token from url or active session
  useEffect(() => {
    const tokenFromUrl = searchParams.get("checkin");
    if (tokenFromUrl === QR_ACCESS_TOKEN) {
      sessionStorage.setItem("jra_qr_checkin_verified", "true");
      setHasQrAccess(true);
    } else if (sessionStorage.getItem("jra_qr_checkin_verified") === "true") {
      setHasQrAccess(true);
    } else {
      setHasQrAccess(false);
    }
  }, [searchParams]);

  // selected session details
  const sessionDetails =
    sessionTier === "basic"
      ? {
          name: "Komunitas Basic",
          price: "Rp 50.000",
          benefit: "Include 1 Minuman Cafe (1 Robot 1 Kelompok di Lokasi)",
        }
      : {
          name: "Komunitas Premium",
          price: "Rp 500.000",
          benefit:
            "Include 1 Minuman Cafe + 1 Orang 1 Robot (Diberikan & Dibawa Pulang)",
        };

  // handle check-in submit
  const handleCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const result = verifyMemberLogin(accountInput, passwordInput);
    if (!result.ok || !result.member) {
      setErrorMsg(result.reason || "Gagal login absensi.");
      return;
    }

    setCheckedInMember(result.member);
  };

  if (hasQrAccess === null) {
    return null;
  }

  // block direct browser access without qr scan
  if (!hasQrAccess) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-sm p-7 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto text-xl font-bold">
            📷
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Scan QR Code di Lokasi Cafe
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Halaman absensi hanya dapat dibuka dengan cara{" "}
            <strong>memindai (scan) QR Code meja Java Robotic Academy</strong>{" "}
            saat Anda sudah tiba di lokasi cafe pertemuan hari Minggu.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-block px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
            >
              ← Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4">
      <div className="max-w-md mx-auto">
        {/* header */}
        <div className="text-center mb-6">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
            ✓ QR Lokasi Cafe Terverifikasi
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Absensi Pertemuan Cafe
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Masukkan Email / ID Member &amp; Password akun JRA Anda.
          </p>
        </div>

        {/* success receipt */}
        {checkedInMember ? (
          <div className="bg-white rounded-2xl border border-emerald-200 shadow-sm p-6 space-y-5">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block">
                Check-In Berhasil
              </span>
              <h2 className="text-xl font-extrabold text-emerald-950 mt-1">
                {checkedInMember.fullName}
              </h2>
              <span className="text-xs font-mono text-emerald-800">
                {checkedInMember.memberId}
              </span>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Paket Hari Ini:</span>
                <span className="font-bold text-slate-900">
                  {sessionDetails.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Biaya Pertemuan:</span>
                <span className="font-extrabold text-blue-700">
                  {sessionDetails.price}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fasilitas:</span>
                <span className="font-semibold text-slate-800 text-right max-w-[60%]">
                  {sessionDetails.benefit}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Ukuran Kaos Starter Kit:</span>
                <span className="font-bold text-slate-900">
                  {checkedInMember.shirtSize}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 text-center leading-relaxed">
              Tunjukkan layar ini ke mentor/admin di cafe untuk klaim{" "}
              <strong>1 Minuman Cafe</strong> &amp; starter kit Anda.
            </p>

            <button
              type="button"
              onClick={() => {
                setCheckedInMember(null);
                setPasswordInput("");
              }}
              className="w-full py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Ganti Akun / Absen Member Lain
            </button>
          </div>
        ) : (
          /* login form */
          <form
            onSubmit={handleCheckIn}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4"
          >
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email atau ID Member JRA
              </label>
              <input
                type="text"
                required
                placeholder="email@contoh.com atau JRA-2026-XXXX"
                value={accountInput}
                onChange={(e) => setAccountInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password / PIN Akun
              </label>
              <input
                type="password"
                required
                placeholder="Password saat registrasi"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Pilih Paket Pertemuan Hari Ini
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSessionTier("basic")}
                  className={`p-3 rounded-xl border text-left cursor-pointer ${
                    sessionTier === "basic"
                      ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-600"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <span className="block text-xs font-bold text-slate-900">
                    Basic
                  </span>
                  <span className="block text-sm font-extrabold text-blue-700">
                    Rp 50.000
                  </span>
                  <span className="block text-[11px] text-slate-500 mt-1">
                    Minuman + 1 Robot/Kelompok
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSessionTier("premium")}
                  className={`p-3 rounded-xl border text-left cursor-pointer ${
                    sessionTier === "premium"
                      ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-600"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <span className="block text-xs font-bold text-slate-900">
                    Premium
                  </span>
                  <span className="block text-sm font-extrabold text-blue-700">
                    Rp 500.000
                  </span>
                  <span className="block text-[11px] text-slate-500 mt-1">
                    Minuman + 1 Robot (Dibawa Pulang)
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer shadow-sm"
            >
              Konfirmasi Kehadiran Sekarang →
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function AbsensiPage() {
  return (
    <Suspense fallback={null}>
      <AbsensiGateContent />
    </Suspense>
  );
}