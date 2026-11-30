"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { JraMemberRecord } from "../../data/memberStore";

export default function AdminPage() {
  const [members, setMembers] = useState<JraMemberRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cafeMeetupInfo, setCafeMeetupInfo] = useState(
    "Cafe Partner Bandung (Pukul 10.00 WIB)"
  );

  // load member list from supabase database
  const refreshData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/members", { cache: "no-store" });
      const data = await res.json();
      if (data.ok && Array.isArray(data.members)) {
        setMembers(data.members);
      }
    } catch (err) {
      console.error("Gagal mengambil data member dari Supabase:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const formatWaPhone = (rawPhone: string) => {
    const digits = rawPhone.replace(/\D/g, "");
    if (digits.startsWith("0")) return "62" + digits.slice(1);
    if (digits.startsWith("62")) return digits;
    return "62" + digits;
  };

  // activate account in supabase and send whatsapp notification
  const handleApproveAndNotify = async (member: JraMemberRecord) => {
    await fetch(`/api/members/${member.memberId}`, { method: "PATCH" });
    await refreshData();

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

    window.open(
      `https://wa.me/${waNumber}?text=${encodeURIComponent(notifMsg)}`,
      "_blank"
    );
  };

  // delete member record from supabase
  const handleDeleteMember = async (memberId: string) => {
    await fetch(`/api/members/${memberId}`, { method: "DELETE" });
    await refreshData();
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* top header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Admin Panel — Verifikasi &amp; Notifikasi HP Member
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Konfirmasi pembayaran QRIS Rp 100.000 dan kirim notifikasi lokasi
              cafe ke HP user.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="px-4 py-2 rounded-full border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
            >
              Beranda
            </Link>
            <Link
              href="/absensi"
              className="px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white"
            >
              Halaman Absensi Cafe →
            </Link>
          </div>
        </div>

        {/* cafe location box */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xs font-bold text-slate-900">
              Info Lokasi &amp; Jam Pertemuan Minggu Depan:
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Teks ini otomatis masuk ke pesan notifikasi WhatsApp member.
            </p>
          </div>
          <input
            type="text"
            value={cafeMeetupInfo}
            onChange={(e) => setCafeMeetupInfo(e.target.value)}
            className="w-full sm:w-96 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        {/* members table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Memuat data member dari Supabase...
            </div>
          ) : members.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Belum ada data pendaftar di database Supabase.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3.5">ID Member &amp; Invoice</th>
                    <th className="px-5 py-3.5">Nama &amp; No. HP</th>
                    <th className="px-5 py-3.5">Program &amp; Kaos</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {members.map((m) => (
                    <tr key={m.memberId} className="hover:bg-slate-50/60">
                      <td className="px-5 py-4">
                        <span className="font-mono font-bold text-slate-900 block">
                          {m.memberId}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {m.invoiceNumber}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-bold text-slate-900 block">
                          {m.fullName}
                        </span>
                        <span className="text-slate-500 block">{m.email}</span>
                        <span className="text-blue-600 font-semibold">
                          HP/WA: {m.whatsapp}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-semibold text-slate-800 block">
                          {m.packageTitle}
                        </span>
                        <span className="text-slate-500">
                          Kaos: {m.shirtSize} • {m.amount}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {m.status === "ACTIVE" ? (
                          <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] tracking-wide">
                            ✓ AKTIF &amp; TERNOTIFIKASI
                          </span>
                        ) : (
                          <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] tracking-wide">
                            ⏳ MENUNGGU KONFIRMASI
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleApproveAndNotify(m)}
                          className={`px-3.5 py-2 rounded-xl font-bold text-white cursor-pointer ${
                            m.status === "ACTIVE"
                              ? "bg-slate-900 hover:bg-slate-800"
                              : "bg-emerald-600 hover:bg-emerald-700"
                          }`}
                        >
                          {m.status === "ACTIVE"
                            ? "Kirim Ulang Notif 📲"
                            : "ACC & Kirim Notif 📲"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMember(m.memberId)}
                          className="px-2.5 py-2 rounded-xl border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 font-bold cursor-pointer"
                          title="Hapus member"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

