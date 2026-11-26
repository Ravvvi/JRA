"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  activateMemberStatus,
  getMembers,
  JraMemberRecord,
  markMemberNotified,
} from "../../data/memberStore";

// admin access pin
const ADMIN_PIN = "jra2026";

// format phone number to 62xxx
function formatWaPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  return `62${digits}`;
}

export default function AdminVerificationPage() {
  // auth state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  // member & meetup state
  const [members, setMembers] = useState<JraMemberRecord[]>([]);
  const [cafeMeetupInfo, setCafeMeetupInfo] = useState(
    "Cafe Partner Bandung (Pukul 10.00 WIB)"
  );

  // check saved admin session
  useEffect(() => {
    if (sessionStorage.getItem("jra_admin_auth") === "true") {
      setIsAuthenticated(true);
    }
    setMembers(getMembers());
  }, []);

  // handle admin login
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      sessionStorage.setItem("jra_admin_auth", "true");
      setIsAuthenticated(true);
      setPinError("");
    } else {
      setPinError("PIN Admin salah.");
    }
  };

  // reload member list
  const refreshData = () => {
    setMembers(getMembers());
  };

  // activate account and send whatsapp notification
  const handleApproveAndNotify = (member: JraMemberRecord) => {
    activateMemberStatus(member.memberId);
    markMemberNotified(member.memberId);
    refreshData();

    const waNumber = formatWaPhone(member.whatsapp);
    const notifMsg = [
      `Halo *${member.fullName}*! 👋`,
      `Selamat, akun member *Java Robotic Academy* Anda telah *AKTIF & TERKONFIRMASI*!`,
      ``,
      `*ID Member JRA:* ${member.memberId}`,
      `*Email Login:* ${member.email}`,
      `*Program:* ${member.packageTitle}`,
      `*Starter Kit:* Kaos (${member.shirtSize}) + ID Card Member`,
      ``,
      `📍 *Jadwal Kehadiran Pertemuan Perdana:*`,
      `Silakan hadir pada *Hari Minggu berikutnya* di *${cafeMeetupInfo}* untuk pengambilan Kaos + ID Card sekaligus sesi belajar perdana.`,
      ``,
      `Sampai jumpa di lokasi! 🤖`,
    ].join("\n");

    // for notification
    window.open(
      `https://wa.me/${waNumber}?text=${encodeURIComponent(notifMsg)}`,
      "_blank"
    );
  };

  // delete member record
  const handleDeleteMember = (memberId: string) => {
    const filtered = getMembers().filter((m) => m.memberId !== memberId);
    localStorage.setItem("jra_registered_members_v1", JSON.stringify(filtered));
    refreshData();
  };

  // login gate screen
  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="max-w-sm w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <div className="text-center">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-extrabold mb-2">
              JRA ADMIN
            </span>
            <h1 className="text-lg font-extrabold text-slate-900">
              Verifikasi Akses Admin
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Masukkan PIN untuk mengelola konfirmasi pembayaran member.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            {pinError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 text-center font-medium">
                {pinError}
              </div>
            )}
            <input
              type="password"
              required
              placeholder="Masukkan PIN Admin"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              Masuk Panel Admin →
            </button>
          </form>

          <div className="text-center pt-1">
            <Link href="/" className="text-xs text-slate-500 hover:text-slate-900">
              ← Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        {/* header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Admin Panel — Verifikasi & Notifikasi HP Member
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Konfirmasi pembayaran QRIS Rp 100.000 dan kirim notifikasi lokasi cafe ke HP user.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Beranda
            </Link>
            <Link
              href="/absensi"
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
            >
              Halaman Absensi Cafe →
            </Link>
          </div>
        </div>

        {/* meetup location input */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs">
            <span className="font-bold text-slate-900 block">
              Info Lokasi & Jam Pertemuan Minggu Depan:
            </span>
            <span className="text-slate-500">
              Teks ini otomatis masuk ke pesan notifikasi WhatsApp member.
            </span>
          </div>
          <input
            type="text"
            value={cafeMeetupInfo}
            onChange={(e) => setCafeMeetupInfo(e.target.value)}
            className="sm:w-96 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        {/* member table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          {members.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Belum ada data pendaftar baru. Silakan uji pendaftaran di{" "}
              <Link href="/trial-class" className="text-blue-600 font-semibold underline">
                /trial-class
              </Link>
              .
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-600">
                  <th className="py-3.5 px-4">ID Member & Invoice</th>
                  <th className="py-3.5 px-4">Nama & No. HP</th>
                  <th className="py-3.5 px-4">Program & Kaos</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {members.map((m) => (
                  <tr key={m.memberId} className="hover:bg-slate-50/70">
                    <td className="py-4 px-4">
                      <span className="font-mono font-bold text-slate-900 block">
                        {m.memberId}
                      </span>
                      <span className="text-xs text-slate-500">{m.invoiceNumber}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-bold text-slate-900 block">
                        {m.fullName}
                      </span>
                      <span className="text-xs text-slate-600 block">{m.email}</span>
                      <span className="text-xs font-semibold text-blue-700">
                        HP/WA: {m.whatsapp}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-medium text-slate-800 block">
                        {m.packageTitle}
                      </span>
                      <span className="text-xs text-slate-600">
                        Kaos: {m.shirtSize} • {m.amount}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {m.status === "ACTIVE" ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                          ✓ AKTIF & TERNOTIFIKASI
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                          ⏳ Menunggu Konfirmasi
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleApproveAndNotify(m)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer shadow-xs ${
                            m.status === "PENDING"
                              ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                              : "bg-slate-800 hover:bg-slate-700 text-white"
                          }`}
                        >
                          {m.status === "PENDING"
                            ? "Aktifkan & Kirim Notif 📲"
                            : "Kirim Ulang Notif 📲"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMember(m.memberId)}
                          className="px-2.5 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                          title="Hapus data"
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  );
}