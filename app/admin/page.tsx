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

interface GallerySlideItem {
  id: string;
  imageUrl: string;
  caption: string;
}

interface AbsensiRecord {
  id: string;
  member_id: string;
  full_name: string;
  session_date: string;
  status: string;
  notes?: string;
  created_at: string;
}

const DEFAULT_ADMIN_WHATSAPP = "6282295983438";

function normalizeWhatsAppNumber(raw?: string | null): string {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return DEFAULT_ADMIN_WHATSAPP;
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  if (digits.startsWith("62")) return digits;
  return "62" + digits;
}

async function safeParseJson(res: Response) {
  const rawText = await res.text();
  if (!rawText) return null;
  try {
    return JSON.parse(rawText);
  } catch {
    return null;
  }
}

export default function AdminPage() {
  const [authStatus, setAuthStatus] = useState<"checking" | "guest" | "admin">("checking");
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [members, setMembers] = useState<JraMemberRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [absensiRecords, setAbsensiRecords] = useState<AbsensiRecord[]>([]);
  const [selectedAbsensiDate, setSelectedAbsensiDate] = useState("");
  const [isLoadingAbsensi, setIsLoadingAbsensi] = useState(false);

  const [logoUrl, setLogoUrl] = useState("");
  const [adminWhatsapp, setAdminWhatsapp] = useState(DEFAULT_ADMIN_WHATSAPP);
  const [priceLabel, setPriceLabel] = useState("Rp 100.000");
  const [priceAmount, setPriceAmount] = useState(100000);
  const [nextMeetSchedule, setNextMeetSchedule] = useState(
    "Minggu, Pukul 13.00 - 15.00 WIB - Cafe Partner Bandung"
  );
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [galleryImages, setGalleryImages] = useState<GallerySlideItem[]>([]);
  const [newSlideCaption, setNewSlideCaption] = useState("");
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    const todayWib = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Jakarta",
    });
    setSelectedAbsensiDate(todayWib);
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch(`/api/admin-auth?t=${Date.now()}`, {
          cache: "no-store",
        });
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

  const loadAbsensi = useCallback(async (targetDate: string) => {
    if (!targetDate) return;
    setIsLoadingAbsensi(true);
    try {
      const res = await fetch(`/api/absensi?date=${targetDate}&t=${Date.now()}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        setAbsensiRecords([]);
        return;
      }
      const data = await safeParseJson(res);
      if (data && data.ok && Array.isArray(data.records)) {
        setAbsensiRecords(data.records);
      } else {
        setAbsensiRecords([]);
      }
    } catch (err) {
      console.error("Gagal memuat data absensi:", err);
    } finally {
      setIsLoadingAbsensi(false);
    }
  }, []);

  const applySettingsToState = useCallback((settings: Record<string, unknown>) => {
    setLogoUrl(typeof settings.logoUrl === "string" ? settings.logoUrl : "");
    setAdminWhatsapp(
      normalizeWhatsAppNumber(
        (settings.adminWhatsapp as string) ||
          (settings.admin_whatsapp as string) ||
          DEFAULT_ADMIN_WHATSAPP
      )
    );
    if (typeof settings.priceLabel === "string" && settings.priceLabel) {
      setPriceLabel(settings.priceLabel);
    }
    if (typeof settings.priceAmount === "number") {
      setPriceAmount(settings.priceAmount);
    }
    if (typeof settings.nextMeetSchedule === "string" && settings.nextMeetSchedule) {
      setNextMeetSchedule(settings.nextMeetSchedule);
    }
    if (Array.isArray(settings.nextMeetCategories)) {
      setCategories(settings.nextMeetCategories as string[]);
    }
    if (Array.isArray(settings.packages)) {
      setPackages(settings.packages as PackageItem[]);
    }
    if (Array.isArray(settings.galleryImages)) {
      setGalleryImages((settings.galleryImages as GallerySlideItem[]).slice(0, 5));
    }
  }, []);

  const loadSiteSettings = useCallback(async () => {
    try {
      const settingsRes = await fetch(`/api/site-settings?t=${Date.now()}`, {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          Pragma: "no-cache",
        },
      });
      if (!settingsRes.ok) return;
      const settingsData = await safeParseJson(settingsRes);
      if (settingsData && settingsData.ok && settingsData.settings) {
        applySettingsToState(settingsData.settings);
      }
    } catch (err) {
      console.error("Gagal memuat pengaturan website:", err);
    }
  }, [applySettingsToState]);

  const refreshData = useCallback(async () => {
    setIsLoading(true);
    await loadSiteSettings();
    try {
      const membersRes = await fetch(`/api/members?t=${Date.now()}`, {
        cache: "no-store",
      });

      if (membersRes.status === 401) {
        setAuthStatus("guest");
        return;
      }

      if (!membersRes.ok) {
        setMembers([]);
        return;
      }

      const membersData = await safeParseJson(membersRes);
      if (membersData && membersData.ok && Array.isArray(membersData.members)) {
        setMembers(membersData.members);
      }
    } catch (err) {
      console.error("Gagal memuat data dari Supabase:", err);
    } finally {
      setIsLoading(false);
    }
  }, [loadSiteSettings]);

  useEffect(() => {
    if (authStatus === "admin") {
      refreshData();
    }
  }, [authStatus, refreshData]);

  useEffect(() => {
    if (authStatus === "admin" && selectedAbsensiDate) {
      loadAbsensi(selectedAbsensiDate);
    }
  }, [authStatus, selectedAbsensiDate, loadAbsensi]);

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
        }),
      });
      const data = await safeParseJson(res);

      if (!res.ok || !data || !data.ok) {
        setLoginError((data && data.error) || "Username atau password admin salah.");
        return;
      }

      setPasswordInput("");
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
    setAbsensiRecords([]);
    setAuthStatus("guest");
  };

  const formatRupiahDisplay = (amount: number) => {
    if (!amount) return "Rp 0";
    return "Rp " + new Intl.NumberFormat("id-ID").format(amount);
  };

  const handlePriceAmountChange = (rawValue: string) => {
    const digitsOnly = rawValue.replace(/\D/g, "");
    const numericValue = digitsOnly ? Number(digitsOnly) : 0;
    setPriceAmount(numericValue);
    setPriceLabel(formatRupiahDisplay(numericValue));
  };

  const compressLogoFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxWidth = 180;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas tidak tersedia"));
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/webp", 0.8));
        };
        img.onerror = reject;
        img.src = String(reader.result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const compressedLogo = await compressLogoFile(file);
      setLogoUrl(compressedLogo);
      setSaveMessage("Logo siap disimpan. Klik 'Simpan Pengaturan' untuk menerapkan ke website.");
    } catch {
      setSaveMessage("Gagal memproses file logo.");
    }
  };

  const compressImageFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxWidth = 640;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas tidak tersedia"));
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/webp", 0.68));
        };
        img.onerror = reject;
        img.src = String(reader.result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleUploadNewSlide = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (galleryImages.length >= 5) return;

    try {
      const compressedDataUrl = await compressImageFile(file);
      const newSlide: GallerySlideItem = {
        id: "slide-" + Date.now(),
        imageUrl: compressedDataUrl,
        caption: newSlideCaption.trim(),
      };
      setGalleryImages([...galleryImages, newSlide].slice(0, 5));
      setNewSlideCaption("");
    } catch {
      setSaveMessage("Gagal memproses file gambar.");
    }
  };

  const handleReplaceSlideImage = async (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const compressedDataUrl = await compressImageFile(file);
      const updated = [...galleryImages];
      updated[index] = { ...updated[index], imageUrl: compressedDataUrl };
      setGalleryImages(updated);
    } catch {
      setSaveMessage("Gagal mengganti gambar.");
    }
  };

  const handleSlideCaptionChange = (index: number, caption: string) => {
    const updated = [...galleryImages];
    updated[index] = { ...updated[index], caption };
    setGalleryImages(updated);
  };

  const handleRemoveSlide = (index: number) => {
    setGalleryImages(galleryImages.filter((_, idx) => idx !== index));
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

    const normalizedAdminWa = normalizeWhatsAppNumber(adminWhatsapp);
    setAdminWhatsapp(normalizedAdminWa);

    try {
      const res = await fetch("/api/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          logoUrl,
          adminWhatsapp: normalizedAdminWa,
          priceLabel,
          priceAmount,
          nextMeetSchedule,
          nextMeetCategories: categories,
          packages,
          galleryImages: galleryImages.slice(0, 5),
        }),
      });

      if (res.status === 401) {
        setAuthStatus("guest");
        return;
      }

      if (res.status === 413) {
        setSaveMessage(
          "Gagal menyimpan: Ukuran total gambar terlalu besar. Hapus lalu upload ulang foto."
        );
        return;
      }

      const data = await safeParseJson(res);
      if (res.ok && data && data.ok) {
        if (data.settings) {
          applySettingsToState(data.settings);
        }
        await loadSiteSettings();
        setSaveMessage(
          "Pengaturan, logo, nomor WhatsApp & galeri foto berhasil disimpan ke database."
        );
      } else {
        setSaveMessage(
          "Gagal menyimpan pengaturan: " +
            ((data && data.error) || `HTTP ${res.status}`)
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Kesalahan jaringan";
      setSaveMessage("Terjadi kesalahan koneksi saat menyimpan: " + msg);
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
      `Selamat, akun member *JavaRobotik Community* Anda telah *AKTIF & TERKONFIRMASI*!`,
      ``,
      `*ID Member JRC:* ${member.memberId}`,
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
              Login Admin JRC
            </h1>
            <p className="text-xs text-slate-500">
              Masukkan username dan password admin.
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
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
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

  const activeMembers = members.filter((m) => m.status === "ACTIVE");
  const presentCount = activeMembers.filter((m) =>
    absensiRecords.some(
      (r) => r.member_id.toUpperCase() === m.memberId.toUpperCase()
    )
  ).length;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Admin Panel — Manajemen Kelas & Member JRC
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Atur logo, nomor WhatsApp admin, harga, jadwal, materi pertemuan berikutnya, foto slider, status program, verifikasi member, serta rekap absensi.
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
                Pengaturan Logo, WhatsApp Admin, Harga, Jadwal, Galeri Slider & Status Program
              </h2>
              <p className="text-xs text-slate-500">
                Klik Simpan Pengaturan setelah menambah/mengubah logo, nomor WhatsApp, foto, atau materi.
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
            <div
              className={`p-3 rounded-xl border text-xs font-semibold ${
                saveMessage.startsWith("Gagal") || saveMessage.startsWith("Terjadi")
                  ? "bg-red-50 border-red-200 text-red-800"
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
              }`}
            >
              {saveMessage}
            </div>
          )}

          <div className="space-y-3 border-b border-slate-100 pb-6">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700">
                Logo Website (Tampil di Sebelah Kiri "JavaRobotik")
              </label>
              <span className="text-[11px] font-semibold text-slate-400">
                Disarankan PNG transparan / persegi
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Preview Logo JRC"
                    className="h-9 w-9 rounded-lg object-contain bg-white border border-slate-200 p-0.5"
                  />
                ) : (
                  <div className="h-9 w-9 rounded-lg border border-dashed border-slate-300 bg-white flex items-center justify-center text-[10px] font-bold text-slate-400">
                    Logo
                  </div>
                )}
                <span className="text-sm font-extrabold text-slate-900">
                  Java<span className="text-blue-600">Robotik</span> Community
                </span>
              </div>

              <div className="flex items-center gap-2">
                <label className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">
                  {logoUrl ? "Ganti Logo Website" : "+ Upload Logo Website"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadLogo}
                    className="hidden"
                  />
                </label>

                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl("")}
                    className="px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer"
                  >
                    Hapus Logo
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-3 border-b border-slate-100 pb-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <label className="block text-xs font-bold text-slate-700">
                  Foto Slider Bergerak Halaman Utama ({galleryImages.length} / 5 Foto)
                </label>
                <span className="text-[11px] font-semibold text-slate-400">
                  Maksimal 5 foto
                </span>
              </div>

              {galleryImages.length < 5 && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    value={newSlideCaption}
                    onChange={(e) => setNewSlideCaption(e.target.value)}
                    placeholder="Keterangan foto baru (opsional)..."
                    className="w-full sm:w-64 rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <label className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer shrink-0">
                    + Pilih & Tambah Foto ({5 - galleryImages.length} slot tersisa)
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadNewSlide}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {galleryImages.map((slide, idx) => (
                <div
                  key={slide.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-2.5 space-y-2 flex flex-col justify-between"
                >
                  <div className="relative h-24 rounded-xl overflow-hidden bg-slate-900">
                    <img
                      src={slide.imageUrl}
                      alt={`Slide ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-[10px] font-bold">
                      #{idx + 1}
                    </span>
                  </div>

                  <input
                    type="text"
                    value={slide.caption}
                    onChange={(e) =>
                      handleSlideCaptionChange(idx, e.target.value)
                    }
                    placeholder="Keterangan singkat..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] text-slate-900 focus:border-blue-600 focus:outline-none"
                  />

                  <div className="flex items-center gap-1.5">
                    <label className="flex-1 text-center py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer">
                      Ganti Foto
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleReplaceSlideImage(idx, e)}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlide(idx)}
                      className="px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-bold cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nomor WhatsApp Admin / CS
              </label>
              <input
                type="text"
                value={adminWhatsapp}
                onChange={(e) => setAdminWhatsapp(e.target.value)}
                placeholder="6282295983438"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <p className="text-[11px] text-slate-400 mt-1 font-mono">
                wa.me/{normalizeWhatsAppNumber(adminWhatsapp)}
              </p>
            </div>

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
                type="text"
                inputMode="numeric"
                value={formatRupiahDisplay(priceAmount)}
                onChange={(e) => handlePriceAmountChange(e.target.value)}
                placeholder="Rp 100.000"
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

        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-base font-extrabold text-slate-900">
              Daftar Pendaftar & Verifikasi Member ({members.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ACC pendaftar yang sudah membayar agar statusnya aktif dan bisa mengisi absensi.
            </p>
          </div>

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
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Rekap Absensi Pertemuan Cafe ({presentCount} / {activeMembers.length} Hadir)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Otomatis mencocokkan member aktif dengan data check-in dari halaman /absensi pada tanggal terpilih.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={selectedAbsensiDate}
                onChange={(e) => setSelectedAbsensiDate(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => loadAbsensi(selectedAbsensiDate)}
                disabled={isLoadingAbsensi}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-xs font-bold cursor-pointer"
              >
                {isLoadingAbsensi ? "Memuat..." : "Refresh"}
              </button>
            </div>
          </div>

          {activeMembers.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Belum ada member berstatus AKTIF. Klik "ACC & Kirim Notif" pada tabel member di atas terlebih dahulu.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3.5">ID Member</th>
                    <th className="px-5 py-3.5">Nama Lengkap</th>
                    <th className="px-5 py-3.5">Program</th>
                    <th className="px-5 py-3.5">Waktu Check-in & Catatan</th>
                    <th className="px-5 py-3.5">Status Kehadiran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {activeMembers.map((m) => {
                    const record = absensiRecords.find(
                      (r) =>
                        String(r.member_id || "").toUpperCase() ===
                        m.memberId.toUpperCase()
                    );
                    return (
                      <tr key={m.memberId} className="hover:bg-slate-50/60">
                        <td className="px-5 py-3.5 font-mono font-bold text-slate-900">
                          {m.memberId}
                        </td>
                        <td className="px-5 py-3.5 font-bold text-slate-900">
                          {m.fullName}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {m.packageTitle}
                        </td>
                        <td className="px-5 py-3.5 text-slate-500">
                          {record ? (
                            <>
                              <span className="font-semibold text-slate-700">
                                {new Date(record.created_at).toLocaleTimeString(
                                  "id-ID",
                                  {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  }
                                )}{" "}
                                WIB
                              </span>
                              {record.notes ? ` • ${record.notes}` : ""}
                            </>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          {record ? (
                            <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] tracking-wide">
                              HADIR DI CAFE
                            </span>
                          ) : (
                            <span className="inline-block px-3 py-1 rounded-full bg-red-100 text-red-700 font-bold text-[10px] tracking-wide">
                              BELUM / TIDAK HADIR
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}