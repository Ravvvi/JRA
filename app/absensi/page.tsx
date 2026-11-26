"use client";

import React, { useState } from "react";
import Link from "next/link";
import { JRA_WHATSAPP_NUMBER } from "../../data/trialPackages";
import { verifyMemberLogin } from "../../data/memberStore";

export default function CafeAttendancePage() {
  const [jraAccount, setJraAccount] = useState("");
  const [pinOrPassword, setPinOrPassword] = useState("");
  const [cafeLocation, setCafeLocation] = useState("Cafe Partner Bandung - Pusat");
  const [sessionTier, setSessionTier] = useState<"basic" | "premium">("premium");
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState("");
  const [memberDisplayName, setMemberDisplayName] = useState("");
  const [loginError, setLoginError] = useState("");

  const sessionDetails =
    sessionTier === "basic"
      ? {
          name: "Komunitas Basic",
          price: "Rp 50.000",
          benefit: "Include 1 Minuman Cafe (Membawa Kit Robot Sendiri)",
        }
      : {
          name: "Komunitas Premium",
          price: "Rp 75.000",
          benefit: "Include 1 Minuman Cafe + Peminjaman Kit Robot JRA",
        };

  const handleCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    const check = verifyMemberLogin(jraAccount, pinOrPassword);
    if (!check.ok || !check.member) {
      setLoginError(check.reason || "Gagal memverifikasi akun.");
      return;
    }

    const now = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setMemberDisplayName(`${check.member.fullName} (${check.member.memberId})`);
    setCheckInTime(`${now} WIB`);
    setIsCheckedIn(true);
  };

  const handleConfirmAdmin = () => {
    const msg = [
      `Halo Admin Java Robotic Academy, saya melakukan *Absensi Offline Cafe*:`,
      ``,
      `*Member JRA:* ${memberDisplayName}`,
      `*Lokasi Cafe:* ${cafeLocation}`,
      `*Paket Sesi:* ${sessionDetails.name} (${sessionDetails.price})`,
      `*Waktu Check-in:* ${checkInTime}`,
      ``,
      `Mohon konfirmasi absensi & pembayaran sesi hari ini. Terima kasih!`,
    ].join("\n");

    window.open(
      `https://wa.me/${JRA_WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,
      "_blank"
    );
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4">
      <div className="max-w-md mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/trial-class"
            className="text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            ← Halaman Pendaftaran
          </Link>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-2.5 py-1 rounded-full">
            Check-In Cafe
          </span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-slate-900 text-white p-6 text-center">
            <h1 className="text-xl font-bold tracking-tight">
              Absensi & Sesi Belajar Komunitas
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              Java Robotic Academy — Offline Cafe Meetup
            </p>
          </div>

          {!isCheckedIn ? (
            <form onSubmit={handleCheckIn} className="p-6 space-y-5">
              {loginError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium leading-relaxed">
                  {loginError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Akun JRA (ID Member / Email) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: JRA-2026-1234 atau email"
                  value={jraAccount}
                  onChange={(e) => setJraAccount(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Password Akun JRA *
                </label>
                <input
                  type="password"
                  required
                  placeholder="Masukkan password akun"
                  value={pinOrPassword}
                  onChange={(e) => setPinOrPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Lokasi Cafe
                </label>
                <select
                  value={cafeLocation}
                  onChange={(e) => setCafeLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:border-blue-600 focus:outline-none"
                >
                  <option value="Cafe Partner Bandung - Pusat">
                    Cafe Partner Bandung - Pusat
                  </option>
                  <option value="Cafe Partner Bandung - Timur">
                    Cafe Partner Bandung - Timur
                  </option>
                  <option value="Cafe Partner Bandung - Utara">
                    Cafe Partner Bandung - Utara
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Pilih Paket Pertemuan Hari Ini *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSessionTier("basic")}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      sessionTier === "basic"
                        ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span className="block text-xs font-bold text-slate-900">
                      Basic
                    </span>
                    <span className="block text-base font-extrabold text-blue-700 mt-0.5">
                      Rp 50.000
                    </span>
                    <span className="block text-[11px] text-slate-500 mt-1">
                      Include Minuman
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSessionTier("premium")}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      sessionTier === "premium"
                        ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span className="block text-xs font-bold text-slate-900">
                      Premium
                    </span>
                    <span className="block text-base font-extrabold text-blue-700 mt-0.5">
                      Rp 500.000
                    </span>
                    <span className="block text-[11px] text-slate-500 mt-1">
                      Minuman + Robot
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Konfirmasi Absensi Sekarang →
              </button>
            </form>
          ) : (
            <div className="p-6 text-center space-y-5">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl font-bold mx-auto">
                ✓
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Absensi Berhasil Dicatat!
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Check-in pada <strong>{checkInTime}</strong> • {cafeLocation}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Member JRA:</span>
                  <span className="font-bold text-slate-900">
                    {memberDisplayName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Paket Pertemuan:</span>
                  <span className="font-bold text-slate-900">
                    {sessionDetails.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tagihan Sesi:</span>
                  <span className="font-extrabold text-blue-700 text-sm">
                    {sessionDetails.price}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleConfirmAdmin}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
                >
                  Kirim Bukti Absensi ke Coach / Kasir WA
                </button>
                <button
                  type="button"
                  onClick={() => setIsCheckedIn(false)}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Ulangi / Ganti Akun
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}