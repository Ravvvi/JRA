"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { JraMemberRecord } from "../../data/memberStore";

interface PackageItem {
  id: string;
  title: string;
  status: "READY" | "COMING_SOON";
  description: string;
}

interface GalleryImageItem {
  id: string;
  imageUrl: string;
  caption: string;
}

interface SiteSettingsPayload {
  priceLabel: string;
  priceAmount: number;
  nextMeetSchedule: string;
  nextMeetCategories: string[];
  packages: PackageItem[];
  galleryImages: GalleryImageItem[];
}

const DEFAULT_SETTINGS: SiteSettingsPayload = {
  priceLabel: "Rp 100.000",
  priceAmount: 100000,
  nextMeetSchedule: "Minggu, 13.00 - 15.00 WIB - Cafe Partner Bandung",
  nextMeetCategories: [
    "Basic Electronics & Sensor",
    "Mikrokontroler ESP32 / Arduino",
    "Logika Pemrograman Robot",
  ],
  packages: [
    {
      id: "basic",
      title: "Komunitas Basic",
      status: "READY",
      description: "Belajar kolaboratif berkelompok setiap hari Minggu di cafe.",
    },
    {
      id: "premium",
      title: "Komunitas Premium",
      status: "READY",
      description:
        "Biaya Rp 500.000 / pertemuan — setiap peserta mendapat 1 robot sendiri yang diberikan langsung untuk dibawa pulang.",
    },
    {
      id: "iot-advanced",
      title: "Private Course",
      status: "COMING_SOON",
      description:
        "Pendampingan eksklusif satu siswa satu coach langsung di rumah Anda. Segera hadir!",
    },
  ],
  galleryImages: [],
};

async function compressImageToDataUrl(
  file: File,
  maxWidth = 960,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Failed to decode image"));
      img.src = String(reader.result || "");
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [authError, setAuthError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [members, setMembers] = useState<JraMemberRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cafeMeetupInfo, setCafeMeetupInfo] = useState(
    "Cafe Partner Bandung (Minggu, 13.00 - 15.00 WIB)"
  );

  const [settings, setSettings] = useState<SiteSettingsPayload>(DEFAULT_SETTINGS);
  const [categoriesText, setCategoriesText] = useState(
    DEFAULT_SETTINGS.nextMeetCategories.join(", ")
  );
  const [newSlideCaption, setNewSlideCaption] = useState("dokumentasi kegiatan");
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState("");
  const [settingsError, setSettingsError] = useState("");

  const refreshData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [membersRes, settingsRes] = await Promise.all([
        fetch("/api/members", { cache: "no-store" }),
        fetch("/api/site-settings", { cache: "no-store" }),
      ]);

      if (membersRes.status === 401 || settingsRes.status === 401) {
        setIsAuthenticated(false);
        return;
      }

      const membersData = await membersRes.json();
      if (membersData.ok && Array.isArray(membersData.members)) {
        setMembers(membersData.members);
      }

      const settingsData = await settingsRes.json();
      if (settingsData.ok && settingsData.settings) {
        const loaded: SiteSettingsPayload = {
          priceLabel: settingsData.settings.priceLabel || DEFAULT_SETTINGS.priceLabel,
          priceAmount: settingsData.settings.priceAmount || DEFAULT_SETTINGS.priceAmount,
          nextMeetSchedule:
            settingsData.settings.nextMeetSchedule || DEFAULT_SETTINGS.nextMeetSchedule,
          nextMeetCategories:
            Array.isArray(settingsData.settings.nextMeetCategories) &&
            settingsData.settings.nextMeetCategories.length > 0
              ? settingsData.settings.nextMeetCategories
              : DEFAULT_SETTINGS.nextMeetCategories,
          packages:
            Array.isArray(settingsData.settings.packages) &&
            settingsData.settings.packages.length > 0
              ? settingsData.settings.packages
              : DEFAULT_SETTINGS.packages,
          galleryImages: Array.isArray(settingsData.settings.galleryImages)
            ? settingsData.settings.galleryImages.slice(0, 5)
            : [],
        };
        setSettings(loaded);
        setCategoriesText(loaded.nextMeetCategories.join(", "));
      }
    } catch (err) {
      console.error("Failed to fetch admin data:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch("/api/admin-auth", { cache: "no-store" });
        const data = await res.json();
        if (res.ok && data.authenticated) {
          setIsAuthenticated(true);
          await refreshData();
        } else {
          setIsAuthenticated(false);
        }
      } catch {
        setIsAuthenticated(false);
      } finally {
        setAuthChecking(false);
      }
    };
    checkSession();
  }, [refreshData]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsLoggingIn(true);
    try {
      const res = await fetch("/api/admin-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, accessCode }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setIsAuthenticated(true);
        setPassword("");
        setAccessCode("");
        await refreshData();
      } else {
        setAuthError(data.error || "Kredensial login admin tidak valid.");
      }
    } catch {
      setAuthError("Terjadi gangguan saat memverifikasi login.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin-auth", { method: "DELETE" });
    setIsAuthenticated(false);
    setUsername("");
    setPassword("");
    setAccessCode("");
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
      `Silakan hadir pada *${cafeMeetupInfo}* untuk pengambilan Kaos + ID Card sekaligus sesi belajar perdana.`,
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

  const handlePackageStatusChange = (
    pkgId: string,
    status: "READY" | "COMING_SOON"
  ) => {
    setSettings((prev) => ({
      ...prev,
      packages: prev.packages.map((pkg) =>
        pkg.id === pkgId ? { ...pkg, status } : pkg
      ),
    }));
  };

  const handleUploadGalleryFiles = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    setSettingsError("");
    setSettingsMessage("");

    const remainingSlots = 5 - settings.galleryImages.length;
    if (remainingSlots <= 0) {
      setSettingsError("Maksimal 5 foto slider. Hapus salah satu foto dulu.");
      return;
    }

    const selectedFiles = files.slice(0, remainingSlots);
    try {
      const processed: GalleryImageItem[] = [];
      for (const file of selectedFiles) {
        const compressedUrl = await compressImageToDataUrl(file);
        processed.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          imageUrl: compressedUrl,
          caption: newSlideCaption.trim() || "dokumentasi kegiatan",
        });
      }
      setSettings((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, ...processed].slice(0, 5),
      }));
    } catch {
      setSettingsError("Gagal memproses file gambar. Gunakan format JPG/PNG/WEBP.");
    }
  };

  const handleRemoveGalleryImage = (id: string) => {
    setSettings((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((item) => item.id !== id),
    }));
  };

  const handleSaveSettings = async () => {
    setIsSavingSettings(true);
    setSettingsError("");
    setSettingsMessage("");

    const parsedCategories = categoriesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: SiteSettingsPayload = {
      ...settings,
      nextMeetCategories:
        parsedCategories.length > 0
          ? parsedCategories
          : DEFAULT_SETTINGS.nextMeetCategories,
      galleryImages: settings.galleryImages.slice(0, 5),
    };

    try {
      const res = await fetch("/api/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setSettingsMessage("Pengaturan & galeri foto berhasil disimpan ke database.");
      } else {
        setSettingsError(data.error || "Gagal menyimpan pengaturan.");
      }
    } catch {
      setSettingsError("Terjadi gangguan jaringan saat menyimpan pengaturan.");
    } finally {
      setIsSavingSettings(false);
    }
  };

  if (authChecking) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4 text-xs text-slate-500">
        Memeriksa sesi autentikasi admin...
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600">
              Java Robotic Academy
            </span>
            <h1 className="text-xl font-extrabold text-slate-900">
              Login Admin JRA (3 Lapis)
            </h1>
            <p className="text-xs text-slate-500">
              Masukkan username, password, dan kode akses admin untuk membuka panel.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Username Admin
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password Admin
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kode Akses Admin
              </label>
              <input
                type="password"
                required
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            {authError && (
              <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs cursor-pointer"
            >
              {isLoggingIn ? "Memverifikasi..." : "Masuk ke Admin Panel"}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100 text-center">
            <Link
              href="/"
              className="text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              ← Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Admin Panel — Verifikasi & Pengaturan Situs
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Konfirmasi pembayaran QRIS, kelola pengaturan halaman utama, dan kirim notifikasi HP member.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="px-4 py-2 rounded-full border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
            >
              Beranda
            </Link>
            <button
              type="button"
              onClick={handleSaveSettings}
              disabled={isSavingSettings}
              className="px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-xs font-bold text-white cursor-pointer"
            >
              {isSavingSettings ? "Menyimpan..." : "Simpan Pengaturan"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-xs font-bold text-white cursor-pointer"
            >
              Keluar
            </button>
          </div>
        </div>

        {settingsMessage && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800">
            {settingsMessage}
          </div>
        )}

        {settingsError && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
            {settingsError}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-900 mb-1">
                Label Harga Registrasi Awal
              </label>
              <input
                type="text"
                value={settings.priceLabel}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, priceLabel: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-900 mb-1">
                Jadwal Pertemuan Berikutnya
              </label>
              <input
                type="text"
                value={settings.nextMeetSchedule}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    nextMeetSchedule: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-900 mb-1">
              Topik Materi Next Meet (Pisahkan dengan koma)
            </label>
            <input
              type="text"
              value={categoriesText}
              onChange={(e) => setCategoriesText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            {settings.packages.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="text-xs font-bold text-slate-900 block truncate">
                    {pkg.title}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Status program
                  </span>
                </div>
                <select
                  value={pkg.status}
                  onChange={(e) =>
                    handlePackageStatusChange(
                      pkg.id,
                      e.target.value as "READY" | "COMING_SOON"
                    )
                  }
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-800 bg-white"
                >
                  <option value="READY">READY</option>
                  <option value="COMING_SOON">COMING_SOON</option>
                </select>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xs font-extrabold text-slate-900">
                  Foto Slider Bergerak Halaman Utama ({settings.galleryImages.length} / 5 Foto)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Foto otomatis dikompresi sebelum disimpan ke database.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newSlideCaption}
                  onChange={(e) => setNewSlideCaption(e.target.value)}
                  placeholder="dokumentasi kegiatan"
                  className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-900 w-44"
                />
                <label className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">
                  + Pilih & Tambah Foto
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleUploadGalleryFiles}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {settings.galleryImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {settings.galleryImages.map((img) => (
                  <div
                    key={img.id}
                    className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col justify-between"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.imageUrl}
                      alt={img.caption || "dokumentasi kegiatan"}
                      className="w-full h-24 object-cover"
                    />
                    <div className="p-2 flex items-center justify-between gap-1">
                      <span className="text-[10px] text-slate-600 truncate">
                        {img.caption || "dokumentasi kegiatan"}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveGalleryImage(img.id)}
                        className="text-[11px] font-bold text-red-600 hover:text-red-700 cursor-pointer shrink-0"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xs font-bold text-slate-900">
              Info Lokasi & Jam Pertemuan Minggu Depan:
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