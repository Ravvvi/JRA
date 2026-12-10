"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";
import MiniGallerySlider from "../components/trial-class/MiniGallerySlider";

interface PackageItem {
  id: string;
  title: string;
  status: "READY" | "COMING_SOON";
  description: string;
}

interface SiteSettingsData {
  priceLabel: string;
  priceAmount: number;
  nextMeetSchedule: string;
  nextMeetCategories: string[];
  packages: PackageItem[];
}

const LEARNING_MODULES = [
  {
    tag: "Modul 01",
    title: "Dasar Mekanika & Rakit Robot",
    desc: "Mengenal struktur rangka, motor DC, servo, roda, dan keseimbangan mekanik robot bergerak.",
    tools: "Mechanical Kit • Gear & Motor",
  },
  {
    tag: "Modul 02",
    title: "Sensor & Elektronika Terapan",
    desc: "Memahami cara kerja sensor ultrasonik, infrared line follower, cahaya, dan rangkaian mikrokontroler.",
    tools: "Arduino • ESP32 • Sensor Array",
  },
  {
    tag: "Modul 03",
    title: "Logika Coding & Otomasi",
    desc: "Menulis kode logika pergerakan robot dari block coding hingga pemrograman C++ / Python.",
    tools: "Blockly • Arduino IDE • Logic",
  },
  {
    tag: "Modul 04",
    title: "Misi Tantangan & Mini Project",
    desc: "Menguji robot menyelesaikan lintasan rintangan, robot penghindar halangan, hingga proyek kreatif.",
    tools: "Team Challenge • Live Demo",
  },
];

const DEFAULT_SETTINGS: SiteSettingsData = {
  priceLabel: "Rp 100.000",
  priceAmount: 100000,
  nextMeetSchedule: "Minggu, Pukul 13.00 - 15.00 WIB - Cafe Partner Bandung",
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
        "Biaya Rp 500.000 (1x bayar di awal) — peserta mendapat 1 robot sendiri yang diberikan langsung untuk dibawa pulang.",
    },
    {
      id: "iot-advanced",
      title: "Private Course",
      status: "COMING_SOON",
      description:
        "Pendampingan eksklusif satu siswa satu coach langsung di rumah Anda. Segera hadir!",
    },
  ],
};

export default function HomePage() {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [settings, setSettings] = useState<SiteSettingsData>(DEFAULT_SETTINGS);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await fetch("/api/site-settings", { cache: "no-store" });
        const data = await res.json();
        if (data.ok && data.settings) {
          setSettings({
            priceLabel: data.settings.priceLabel || DEFAULT_SETTINGS.priceLabel,
            priceAmount: data.settings.priceAmount || DEFAULT_SETTINGS.priceAmount,
            nextMeetSchedule:
              data.settings.nextMeetSchedule || DEFAULT_SETTINGS.nextMeetSchedule,
            nextMeetCategories:
              Array.isArray(data.settings.nextMeetCategories) &&
              data.settings.nextMeetCategories.length > 0
                ? data.settings.nextMeetCategories
                : DEFAULT_SETTINGS.nextMeetCategories,
            packages:
              Array.isArray(data.settings.packages) &&
              data.settings.packages.length > 0
                ? data.settings.packages
                : DEFAULT_SETTINGS.packages,
          });
        }
      } catch {
        setSettings(DEFAULT_SETTINGS);
      }
    };
    loadSettings();
  }, []);

  const formatRupiah = (amount: number) =>
    "Rp " + new Intl.NumberFormat("id-ID").format(amount);

  const basicInitialTotal = formatRupiah(settings.priceAmount + 50000);
  const premiumInitialTotal = formatRupiah(settings.priceAmount + 500000);

  const basicPkg = settings.packages[0] || DEFAULT_SETTINGS.packages[0];
  const premiumPkg = settings.packages[1] || DEFAULT_SETTINGS.packages[1];
  const thirdPkg = settings.packages[2] || DEFAULT_SETTINGS.packages[2];
  const isThirdReady = thirdPkg.status === "READY";

  const faqItems = [
    {
      q: `Apa saja yang didapat dari biaya registrasi member ${settings.priceLabel}?`,
      a: "Registrasi member cukup dibayar 1 kali seumur hidup. Anda mendapatkan akun resmi member JavaRobotik Community, Kaos resmi JRC sesuai ukuran yang dipilih, serta ID Card Member yang dibagikan saat pertemuan perdana hari Minggu di cafe.",
    },
    {
      q: "Bagaimana rincian biaya pendaftaran perdana dan pertemuan berikutnya?",
      a: `Saat pertama kali mendaftar, total pembayaran adalah registrasi member (${settings.priceLabel}) ditambah paket pilihan: Komunitas Basic Rp 50.000 (total awal ${basicInitialTotal}) atau Komunitas Premium Rp 500.000 1x bayar (total awal ${premiumInitialTotal}). Pada pertemuan-pertemuan berikutnya, Anda tidak perlu membayar biaya registrasi lagi—cukup membayar biaya pertemuan rutinnya saja.`,
    },
    {
      q: "Apa bedanya Komunitas Basic (Rp 50.000 / pertemuan) dan Komunitas Premium (Rp 500.000)?",
      a: "Keduanya sudah termasuk 1 minuman cafe setiap pertemuan hari Minggu. Pada paket Basic (Rp 50.000 / pertemuan), 1 robot digunakan bersama untuk 1 kelompok di lokasi. Pada paket Premium (Rp 500.000 dibayar 1 kali di awal), setiap peserta langsung mendapatkan 1 robot sendiri yang diberikan untuk dibawa pulang.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <Navbar />

      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              Pendaftaran Member & Kelas Offline Minggu Ini Dibuka
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Belajar Merakit & Coding Robot Jadi Seru Bareng{" "}
              <span className="text-blue-600">Komunitas</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Bangun kemampuan logika, elektronika, dan pemrograman robot dari nol.
              Belajar santai setiap hari Minggu di cafe partner bersama mentor
              dan teman satu komunitas.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/trial-class"
                className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-sm transition-all"
              >
                Pilih Paket & Daftar Sekarang →
              </Link>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-4 border-t border-slate-200/80 max-w-lg">
              <div>
                <span className="text-xl font-extrabold text-slate-900 block">
                  {settings.priceLabel}
                </span>
                <span className="text-xs text-slate-500">
                  Reg. 1x + Kaos & ID Card
                </span>
              </div>
              <div>
                <span className="text-xl font-extrabold text-slate-900 block">
                  13.00 - 15.00
                </span>
                <span className="text-xs text-slate-500">
                  Meetup Offline Minggu
                </span>
              </div>
              <div>
                <span className="text-xl font-extrabold text-slate-900 block">
                  Hands-On
                </span>
                <span className="text-xs text-slate-500">
                  100% Praktik Kit Robot
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 block">
                    Starter Kit Member Baru (1x Bayar)
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    JRC Official Member Pass
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                  {settings.priceLabel}
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
                    01
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block text-xs sm:text-sm">
                      Kaos Resmi JavaRobotik
                    </span>
                    <span className="text-xs text-slate-500">
                      Tersedia ukuran Anak & Dewasa (S - XL)
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold shrink-0">
                    02
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block text-xs sm:text-sm">
                      ID Card & Akun Member Resmi
                    </span>
                    <span className="text-xs text-slate-500">
                      Dibagikan langsung saat pertemuan perdana
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shrink-0">
                    03
                  </div>
                  <div>
                    <span className="font-bold text-blue-950 block text-xs sm:text-sm">
                      Jadwal Pertemuan Berikutnya
                    </span>
                    <span className="text-xs text-blue-800">
                      {settings.nextMeetSchedule}
                    </span>
                  </div>
                </div>
              </div>

              <Link
                href="/trial-class"
                className="block w-full text-center py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-colors"
              >
                Mulai Pendaftaran Akun →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-2 w-full">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-blue-800/60 p-6 sm:p-8 shadow-xl text-white">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[11px] font-extrabold uppercase tracking-wider">
                Jalur Prestasi & Kompetisi Nasional
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                Berkesempatan Menjadi Atlet Robotik Resmi JavaRobotik Community!
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Member aktif yang menunjukkan perkembangan teknis dan konsistensi dalam sesi pertemuan berkesempatan direkrut masuk ke{" "}
                <strong className="text-white">Tim Atlet Robotik JRC</strong> untuk mewakili komunitas dalam ajang kompetisi robotika tingkat regional maupun nasional dengan pembinaan intensif.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
              <Link
                href="/trial-class"
                className="inline-flex items-center justify-center px-5 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs transition-colors shadow-sm"
              >
                Daftar Member & Mulai Seleksi →
              </Link>
              <span className="text-[11px] text-center text-slate-400">
                Terbuka untuk seluruh member aktif JRC
              </span>
            </div>
          </div>
        </div>
      </section>

      <MiniGallerySlider />

      <section id="program" className="py-16 lg:py-20 px-4 sm:px-6 bg-slate-50/60">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
              Program JavaRobotik Community
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
              Pilih Suasana Belajar yang Paling Cocok
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Registrasi member {settings.priceLabel} hanya dibayar 1 kali di awal (include Kaos JavaRobotik + ID Card). Pertemuan selanjutnya cukup bayar biaya pertemuan saja.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
                    Komunitas Cafe
                  </span>
                  {basicPkg.status === "COMING_SOON" && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase tracking-wide">
                      Coming Soon
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {basicPkg.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {basicPkg.description}
                </p>

                <div className="my-5 py-4 border-y border-slate-100">
                  <span className="text-2xl font-extrabold text-slate-900">
                    Rp 50.000
                  </span>
                  <span className="text-xs text-slate-500"> / pertemuan</span>
                  <span className="block text-[11px] font-semibold text-slate-500 mt-1">
                    Total daftar awal: {basicInitialTotal} (incl. Reg. {settings.priceLabel})
                  </span>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-700 mb-6">
                  <li>✓ Pertemuan rutin hari Minggu di Cafe</li>
                  <li>✓ Free 1 Minuman Cafe tiap sesi</li>
                  <li>✓ 1 Robot untuk 1 Kelompok (Dipakai di lokasi)</li>
                  <li className="text-slate-400">✕ Robot tidak dibawa pulang</li>
                </ul>
              </div>

              <Link
                href="/trial-class"
                className="block w-full text-center py-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-900 font-bold text-xs transition-colors"
              >
                Lihat Detail Basic →
              </Link>
            </div>

            <div className="bg-white rounded-2xl border-2 border-blue-600 p-6 flex flex-col justify-between shadow-lg shadow-blue-900/5 relative">
              <span className="absolute -top-3 right-5 px-3 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-bold">
                Paling Favorit
              </span>

              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold">
                    1 Orang 1 Robot (Dibawa Pulang)
                  </span>
                  {premiumPkg.status === "COMING_SOON" && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase tracking-wide">
                      Coming Soon
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {premiumPkg.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {premiumPkg.description}
                </p>

                <div className="my-5 py-4 border-y border-slate-100">
                  <span className="text-2xl font-extrabold text-blue-700">
                    Rp 500.000
                  </span>
                  <span className="text-xs text-slate-500"> / 1x bayar (milik sendiri)</span>
                  <span className="block text-[11px] font-semibold text-blue-700 mt-1">
                    Total daftar awal: {premiumInitialTotal} (incl. Reg. {settings.priceLabel})
                  </span>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-700 mb-6">
                  <li>✓ Pertemuan rutin hari Minggu di Cafe</li>
                  <li>✓ Free 1 Minuman Cafe tiap sesi</li>
                  <li>
                    ✓ <strong>1 Orang 1 Robot (1x Bayar & Dibawa Pulang)</strong>
                  </li>
                  <li>✓ Praktik merakit & coding mandiri bersama mentor</li>
                </ul>
              </div>

              <Link
                href="/trial-class"
                className="block w-full text-center py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors"
              >
                Pilih Paket Rp 500.000 →
              </Link>
            </div>

            <div
              className={`rounded-2xl border p-6 flex flex-col justify-between relative ${
                isThirdReady
                  ? "bg-white border-slate-200 hover:shadow-md transition-shadow"
                  : "bg-slate-50/80 border-slate-200 opacity-90"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-200/80 text-slate-700 text-xs font-bold">
                    Program Lanjutan
                  </span>
                  {!isThirdReady && (
                    <span className="inline-block px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold uppercase tracking-wide">
                      Coming Soon
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-extrabold text-slate-800">
                  {thirdPkg.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {thirdPkg.description}
                </p>

                <div className="my-5 py-4 border-y border-slate-200/70">
                  <span
                    className={`text-xl font-extrabold ${
                      isThirdReady ? "text-emerald-700" : "text-slate-500"
                    }`}
                  >
                    {isThirdReady ? "Pendaftaran Dibuka" : "Coming Soon"}
                  </span>
                  <span className="text-xs text-slate-400 block mt-0.5">
                    {isThirdReady
                      ? "Tersedia untuk member terdaftar"
                      : "Pendaftaran belum dibuka"}
                  </span>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-600 mb-6">
                  <li>• Pendampingan intensif bersama mentor JRC</li>
                  <li>• Jadwal & materi terstruktur</li>
                  <li>• Kit pembelajaran praktik disiapkan</li>
                  <li>• Evaluasi proyek langsung tiap sesi</li>
                </ul>
              </div>

              {isThirdReady ? (
                <Link
                  href="/trial-class"
                  className="block w-full text-center py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors"
                >
                  Daftar Program Ini →
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="block w-full text-center py-3 rounded-xl bg-slate-200 text-slate-500 font-bold text-xs cursor-not-allowed"
                >
                  Segera Hadir (Coming Soon)
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="kurikulum" className="py-16 lg:py-20 px-4 sm:px-6 bg-white border-t border-slate-200/70">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
                Kurikulum Berbasis Praktik
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
                Apa Saja yang Dipelajari di JRC?
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Materi disesuaikan dengan kemampuan masing-masing siswa tanpa harus hafal teori rumit di awal.
            </p>
          </div>

          <div className="mb-10 p-5 rounded-2xl bg-blue-50/60 border border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700 block">
                Topik Materi Next Meet ({settings.nextMeetSchedule})
              </span>
              <div className="flex flex-wrap gap-2 mt-2">
                {settings.nextMeetCategories.map((cat, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full bg-white border border-blue-200 text-blue-900 text-xs font-bold"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {LEARNING_MODULES.map((mod) => (
              <div
                key={mod.tag}
                className="rounded-2xl border border-slate-200 p-5 bg-white hover:border-blue-300 transition-colors flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md mb-3">
                    {mod.tag}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base mb-2">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    {mod.desc}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-500">
                  {mod.tools}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="alur-daftar" className="py-16 lg:py-20 px-4 sm:px-6 bg-slate-50/70 border-t border-slate-200/70">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
              Alur Mudah & Praktis
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
              4 Langkah Mulai Belajar di JRC
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Buat Akun & Verifikasi OTP",
                desc: "Isi nama, email aktif, nomor WhatsApp, dan ukuran kaos lalu verifikasi kode OTP email.",
              },
              {
                step: "02",
                title: "Scan QRIS & Kirim Bukti",
                desc: `Transfer total registrasi (${settings.priceLabel}) + paket pilihan via QRIS resmi JRC lalu kirim bukti ke WA CS.`,
              },
              {
                step: "03",
                title: "Terima Notifikasi HP",
                desc: "Akun member Anda diaktifkan dan info lokasi cafe hari Minggu dikirimkan langsung ke HP Anda.",
              },
              {
                step: "04",
                title: "Hadir Minggu & Praktik",
                desc: "Ambil Kaos + ID Card di lokasi cafe dan mulai sesi belajar merakit robot bersama mentor.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-2xl bg-white border border-slate-200/80 space-y-2.5 shadow-2xs"
              >
                <span className="inline-block text-xs font-extrabold text-blue-600 bg-blue-100/80 px-2.5 py-1 rounded-lg">
                  Langkah {item.step}
                </span>
                <h3 className="font-bold text-slate-900 text-base">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-16 lg:py-20 px-4 sm:px-6 bg-white border-t border-slate-200/70">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
              Tanya Jawab
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
              Pertanyaan yang Sering Diajukan
            </h2>
          </div>

          <div className="space-y-3">
            {faqItems.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 overflow-hidden bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-slate-900 hover:bg-slate-50 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <span className="text-slate-400 text-lg leading-none">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 pb-16">
        <div className="max-w-6xl mx-auto rounded-3xl bg-slate-900 text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Siap Bergabung di Sesi Hari Minggu Ini?
            </h2>
            <p className="text-sm text-slate-300 max-w-xl">
              Daftarkan akun member Anda sekarang dan dapatkan Starter Kit Kaos + ID Card resmi JavaRobotik Community.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/trial-class"
              className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-colors"
            >
              Daftar Sekarang →
            </Link>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-slate-200 bg-slate-50 py-8 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-semibold text-slate-700">
            © 2026 JavaRobotik Community. All rights reserved.
          </span>
          <div className="flex items-center gap-5">
            <Link href="/trial-class" className="hover:text-slate-900">
              Pendaftaran
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}