"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { JraMemberRecord } from "../../data/memberStore";

interface PackageItem {
  id: string;
  title: string;
  status: "READY" | "COMING_SOON";
  description: string;
}

export default function AdminPage() {
  const [authStatus, setAuthStatus] = useState<"checking" | "guest" | "admin">("checking");
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [accessCodeInput, setAccessCodeInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [members, setMembers] = useState<JraMemberRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [priceLabel, setPriceLabel] = useState("Rp 100.000");
  const [priceAmount, setPriceAmount] = useState(100000);
  const [nextMeetSchedule, setNextMeetSchedule] = useState(
    "Minggu, Pukul 13.00 - 15.00 WIB - Cafe Partner Bandung"
  );
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch("/api/admin-auth", { cache: "no-store" });
        if (res.ok) {
          setAuthStatus("admin");
        } else {
          setAuthStatus("guest");
        }
      } catch {
        setAuthStatus("guest");
      }
    };
    checkSession();
  }, []);

  const refreshData = async () => {
    setIsLoading(true);
    try {
      const [membersRes, settingsRes] = await Promise.all([
        fetch("/api/members", { cache: "no-store" }),
        fetch("/api/site-settings", { cache: "no-store" }),
      ]);

      if (membersRes.status === 401) {
        setAuthStatus("guest");
        return;
      }

      const membersData = await membersRes.json();
      if (membersData.ok && Array.isArray(membersData.members)) {
        setMembers(membersData.members);
      }

      const settingsData = await settingsRes.json();
      if (settingsData.ok && settingsData.settings) {
        setPriceLabel(settingsData.settings.priceLabel);
        setPriceAmount(settingsData.settings.priceAmount);
        setNextMeetSchedule(settingsData.settings.nextMeetSchedule);
        setCategories(settingsData.settings.nextMeetCategories || []);
        setPackages(settingsData.settings.packages || []);
      }
    } catch (err) {
      console.error("Gagal memuat data dari Supabase:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (authStatus === "admin") {
      refreshData();
    }
  }, [authStatus]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);

    try {
      const res = await fetch("/api/admin-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: usernameInput,
          password: passwordInput,
          accessCode: accessCodeInput,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setLoginError(data.error || "Username, password, atau kode akses salah.");
        return;
      }

      setPasswordInput("");
      setAccessCodeInput("");
      setAuthStatus("admin");
    } catch {
      setLoginError("Gagal terhubung ke server autentikasi.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin-auth", { method: "DELETE" });
    setMembers([]);
    setAuthStatus("guest");
  };

  const handleAddCategory = () => {
    const trimmed = newCategoryInput.trim();
    if (!trimmed) return;
    setCategories([...categories, trimmed]);
    setNewCategoryInput("");
  };

  const handleRemoveCategory = (index: number) => {
    setCategories(categories.filter((_, idx) => idx !== index));
  };

  const handlePackageChange = (
    index: number,
    field: keyof PackageItem,
    value: string
  ) => {
    const updated = [...packages];
    updated[index] = { ...updated[index], [field]: value } as PackageItem;
    setPackages(updated);
  };

  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    setSaveMessage("");

    try {
      const res = await fetch("/api/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          priceLabel,
          priceAmount,
          nextMeetSchedule,
          nextMeetCategories: categories,
          packages,
        }),
      });

      if (res.status === 401) {
        setAuthStatus("guest");
        return;
      }

      const data = await res.json();
      if (data.ok) {
        setSaveMessage("Pengaturan berhasil disimpan ke database.");
      } else {
        setSaveMessage("Gagal menyimpan pengaturan.");
      }
    } catch {
      setSaveMessage("Terjadi kesalahan koneksi saat menyimpan.");
    } finally {
      setIsSavingSettings(false);
    }
  };

  const formatWaPhone = (rawPhone: string) => {
    const digits = rawPhone.replace(/\D/g, "");
    if (digits.startsWith("0")) return "62" + digits.slice(1);
    if (digits.startsWith("62")) return digits;
    return "62" + digits;
  };

  const handleApproveAndNotify = async (member: JraMemberRecord) => {
    await fetch(`/api/members/${member.memberId}`, { method: "PATCH" });
    await refreshData();

    const waNumber = formatWaPhone(member.whatsapp);
    const notifMsg = [
      `Halo *${member.fullName}*!`,
      `Selamat, akun member *Java Robotic Academy* Anda telah *AKTIF & TERKONFIRMASI*!`,
      ``,
      `*ID Member JRA:* ${member.memberId}`,
      `*Email Login:* ${member.email}`,
      `*Program:* ${member.packageTitle}`,
      `*Starter Kit:* Kaos (${member.shirtSize}) + ID Card Member`,
      ``,
      `*Jadwal Kehadiran Pertemuan Perdana:*`,
      `Silakan hadir pada jadwal berikutnya di *${nextMeetSchedule}* untuk pengambilan Kaos + ID Card sekaligus sesi belajar perdana.`,
      ``,
      `Sampai jumpa di lokasi!`,
    ].join("\n");

    window.open(
      `https://wa.me/${waNumber}?text=${encodeURIComponent(notifMsg)}`,
      "_blank"
    );
  };

  const handleDeleteMember = async (memberId: string) => {
    await fetch(`/api/members/${memberId}`, { method: "DELETE" });
    await refreshData();
  };

  if (authStatus === "checking") {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center text-xs text-slate-500">
        Memeriksa sesi keamanan admin...
      </main>
    );
  }

  if (authStatus === "guest") {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <form
          onSubmit={handleLogin}
          className="max-w-sm w-full bg-white rounded-3xl border border-slate-200 shadow-sm p-7 space-y-5"
        >
          <div className="text-center space-y-1">
            <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold uppercase tracking-wider">
              Akses Terbatas
            </span>
            <h1 className="text-xl font-extrabold text-slate-900 pt-1">
              Login Admin JRA
            </h1>
            <p className="text-xs text-slate-500">
              Masukkan username, password, dan kode akses admin.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {loginError}
            </div>
          )}

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Username Admin
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                placeholder="Username admin"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kode Akses Admin
              </label>
              <input
                type="password"
                required
                autoComplete="off"
                placeholder="Masukkan kode akses"
                value={accessCodeInput}
                onChange={(e) => setAccessCodeInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-sm font-bold cursor-pointer"
          >
            {isLoggingIn ? "Memverifikasi..." : "Masuk ke Panel Admin"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Admin Panel — Manajemen Kelas & Member
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Atur harga, jadwal, materi pertemuan berikutnya, status program, serta verifikasi member.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/absensi"
              className="px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white"
            >
              Halaman Absensi Cafe
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-full border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-red-700 cursor-pointer"
            >
              Keluar
            </button>
          </div>
        </div>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Pengaturan Harga, Jadwal & Status Program
              </h2>
              <p className="text-xs text-slate-500">
                Perubahan yang disimpan di sini akan langsung memperbarui tampilan halaman utama dan pendaftaran.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveSettings}
              disabled={isSavingSettings}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white text-xs font-bold cursor-pointer"
            >
              {isSavingSettings ? "Menyimpan..." : "Simpan Pengaturan"}
            </button>
          </div>

          {saveMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
              {saveMessage}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Label Harga Pendaftaran
              </label>
              <input
                type="text"
                value={priceLabel}
                onChange={(e) => setPriceLabel(e.target.value)}
                placeholder="Rp 100.000"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nominal Angka (Rupiah)
              </label>
              <input
                type="number"
                value={priceAmount}
                onChange={(e) => setPriceAmount(Number(e.target.value))}
                placeholder="100000"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Waktu & Lokasi Next Meet
              </label>
              <input
                type="text"
                value={nextMeetSchedule}
                onChange={(e) => setNextMeetSchedule(e.target.value)}
                placeholder="Minggu, Pukul 13.00 - 15.00 WIB - Cafe Partner Bandung"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-slate-700">
              Kategori Materi yang Akan Dipelajari Next Meet
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-semibold"
                >
                  {cat}
                  <button
                    type="button"
                    onClick={() => handleRemoveCategory(idx)}
                    className="text-slate-400 hover:text-red-600 font-bold cursor-pointer"
                  >
                    x
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2 max-w-md pt-1">
              <input
                type="text"
                value={newCategoryInput}
                onChange={(e) => setNewCategoryInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCategory();
                  }
                }}
                placeholder="Tambah kategori materi baru..."
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCategory}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Tambah
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700">
              Status Ketersediaan Program Kelas (Ready / Coming Soon)
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {packages.map((pkg, idx) => (
                <div
                  key={pkg.id || idx}
                  className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Program {idx + 1}
                    </span>
                    <select
                      value={pkg.status}
                      onChange={(e) =>
                        handlePackageChange(idx, "status", e.target.value)
                      }
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border cursor-pointer focus:outline-none ${
                        pkg.status === "READY"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                          : "bg-amber-100 text-amber-800 border-amber-200"
                      }`}
                    >
                      <option value="READY">READY</option>
                      <option value="COMING_SOON">COMING SOON</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    value={pkg.title}
                    onChange={(e) =>
                      handlePackageChange(idx, "title", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                  />

                  <textarea
                    rows={2}
                    value={pkg.description}
                    onChange={(e) =>
                      handlePackageChange(idx, "description", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-600 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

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
                    <th className="px-5 py-3.5">ID Member & Invoice</th>
                    <th className="px-5 py-3.5">Nama & No. HP</th>
                    <th className="px-5 py-3.5">Program & Kaos</th>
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
                            AKTIF & TERNOTIFIKASI
                          </span>
                        ) : (
                          <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] tracking-wide">
                            MENUNGGU KONFIRMASI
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
                            ? "Kirim Ulang Notif"
                            : "ACC & Kirim Notif"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMember(m.memberId)}
                          className="px-2.5 py-2 rounded-xl border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 font-bold cursor-pointer"
                          title="Hapus member"
                        >
                          Hapus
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