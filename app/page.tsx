"use client";

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";

// curriculum cards data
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

// faq items data
const FAQ_ITEMS = [
  {
    q: "Apa saja yang didapat dari biaya registrasi awal Rp 100.000?",
    a: "Anda mendapatkan akun resmi member Java Robotic Academy (untuk absensi di cafe), Kaos resmi JRA sesuai ukuran yang dipilih, serta ID Card Member. Starter kit ini dibagikan saat pertemuan perdana hari Minggu di cafe.",
  },
  {
    q: "Kapan dan di mana pertemuan kelas komunitas diadakan?",
    a: "Pertemuan rutin diadakan setiap hari Minggu di cafe partner yang telah ditentukan. Setelah Anda melakukan pembayaran QRIS Rp 100.000 dan konfirmasi ke WhatsApp CS, admin akan mengirimkan notifikasi lokasi cafe dan jam kumpul ke nomor HP Anda.",
  },
  {
    q: "Apa bedanya Komunitas Basic (Rp 50.000) dan Komunitas Premium (Rp 500.000)?",
    a: "Keduanya sudah termasuk 1 minuman cafe setiap pertemuan hari Minggu. Pada paket Basic (Rp 50.000 / pertemuan), 1 robot digunakan bersama untuk 1 kelompok di lokasi. Pada paket Premium (Rp 500.000 / pertemuan), setiap peserta mendapatkan 1 orang 1 robot dan robotnya diberikan langsung sehingga bisa dibawa pulang.",
  },
  {
    q: "Bagaimana cara kerja absensi saat datang ke cafe?",
    a: "Saat tiba di lokasi cafe, buka halaman Absensi Cafe di website ini (atau scan QR meja JRA), login menggunakan Email/ID Member dan Password yang sudah diaktifkan admin, lalu pilih paket pertemuan hari itu.",
  },
];

export default function HomePage() {
  // active faq index
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <Navbar />

      {/* hero section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* left column */}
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
              <Link
                href="/absensi"
                className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-sm transition-all"
              >
                Sudah Member? Absensi Cafe
              </Link>
            </div>

            {/* key highlights */}
            <div className="pt-4 grid grid-cols-3 gap-4 border-t border-slate-200/80 max-w-lg">
              <div>
                <span className="text-xl font-extrabold text-slate-900 block">
                  Rp 100.000
                </span>
                <span className="text-xs text-slate-500">
                  Reg. Awal + Kaos & ID Card
                </span>
              </div>
              <div>
                <span className="text-xl font-extrabold text-slate-900 block">
                  Setiap Minggu
                </span>
                <span className="text-xs text-slate-500">
                  Meetup Offline Cafe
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

          {/* right column starter kit preview */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 block">
                    Starter Kit Member Baru
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    JRA Official Member Pass
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                  Rp 100.000
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
                    👕
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block text-xs sm:text-sm">
                      Kaos Resmi Java Robotic Academy
                    </span>
                    <span className="text-xs text-slate-500">
                      Tersedia ukuran Anak & Dewasa (S - XL)
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold shrink-0">
                    🪪
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block text-xs sm:text-sm">
                      ID Card & Akun Absensi QR Cafe
                    </span>
                    <span className="text-xs text-slate-500">
                      Digunakan untuk check-in saat sesi offline
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shrink-0">
                    📍
                  </div>
                  <div>
                    <span className="font-bold text-blue-950 block text-xs sm:text-sm">
                      Pertemuan Perdana Hari Minggu
                    </span>
                    <span className="text-xs text-blue-800">
                      Lokasi cafe diinfokan langsung ke WhatsApp Anda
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

      {/* program cards section */}
      <section id="program" className="py-16 lg:py-20 px-4 sm:px-6 bg-slate-50/60">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
              Program Java Robotic Academy
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
              Pilih Suasana Belajar yang Paling Cocok
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Semua jalur diawali dengan registrasi member Rp 100.000 (include Kaos JRA + ID Card).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* basic card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold mb-4">
                  Komunitas Cafe
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Komunitas Basic
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Belajar kolaboratif berkelompok setiap hari Minggu di cafe.
                </p>

                <div className="my-5 py-4 border-y border-slate-100">
                  <span className="text-2xl font-extrabold text-slate-900">
                    Rp 50.000
                  </span>
                  <span className="text-xs text-slate-500"> / pertemuan</span>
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

            {/* premium card */}
            <div className="bg-white rounded-2xl border-2 border-blue-600 p-6 flex flex-col justify-between shadow-lg shadow-blue-900/5 relative">
              <span className="absolute -top-3 right-5 px-3 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-bold">
                Paling Favorit
              </span>

              <div>
                <span className="inline-block px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold mb-4">
                  1 Orang 1 Robot (Dibawa Pulang)
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Komunitas Premium
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Biaya Rp 500.000 / pertemuan — setiap peserta mendapat 1 robot sendiri yang diberikan langsung untuk dibawa pulang.
                </p>

                <div className="my-5 py-4 border-y border-slate-100">
                  <span className="text-2xl font-extrabold text-blue-700">
                    Rp 500.000
                  </span>
                  <span className="text-xs text-slate-500"> / pertemuan</span>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-700 mb-6">
                  <li>✓ Pertemuan rutin hari Minggu di Cafe</li>
                  <li>✓ Free 1 Minuman Cafe tiap sesi</li>
                  <li>✓ <strong>1 Orang 1 Robot (Diberikan & Dibawa Pulang)</strong></li>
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

            {/* private card (coming soon) */}
            <div className="bg-slate-50/80 rounded-2xl border border-slate-200 p-6 flex flex-col justify-between relative opacity-90">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-200/80 text-slate-600 text-xs font-bold">
                    1-on-1 Ke Rumah
                  </span>
                  <span className="inline-block px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold uppercase tracking-wide">
                    Coming Soon
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-slate-800">
                  Private Course
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Pendampingan eksklusif satu siswa satu coach langsung di rumah Anda. Segera hadir!
                </p>

                <div className="my-5 py-4 border-y border-slate-200/70">
                  <span className="text-xl font-extrabold text-slate-500">
                    Coming Soon
                  </span>
                  <span className="text-xs text-slate-400 block mt-0.5">
                    Pendaftaran belum dibuka
                  </span>

                </div>
                
                <ul className="space-y-2.5 text-xs text-slate-500 mb-6">
                  <li>• Coach datang langsung ke rumah siswa</li>
                  <li>• Jadwal & hari belajar fleksibel</li>
                  <li>• Kit pembelajaran dibawa oleh coach</li>
                  <li>• Laporan perkembangan personal tiap sesi</li>
                </ul>
              </div>

              <button
                type="button"
                disabled
                className="block w-full text-center py-3 rounded-xl bg-slate-200 text-slate-500 font-bold text-xs cursor-not-allowed"
              >
                Segera Hadir (Coming Soon)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* curriculum section */}
      <section id="kurikulum" className="py-16 lg:py-20 px-4 sm:px-6 bg-white border-t border-slate-200/70">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
                Kurikulum Berbasis Praktik
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
                Apa Saja yang Dipelajari di JRA?
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Materi disesuaikan dengan kemampuan masing-masing siswa tanpa harus hafal teori rumit di awal.
            </p>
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

      {/* registration steps section */}
      <section id="alur-daftar" className="py-16 lg:py-20 px-4 sm:px-6 bg-slate-50/70 border-t border-slate-200/70">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
              Alur Mudah & Praktis
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
              4 Langkah Mulai Belajar di JRA
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Buat Akun & Pilih Kaos",
                desc: "Isi nama, email, nomor WhatsApp aktif, dan ukuran kaos starter kit Anda.",
              },
              {
                step: "02",
                title: "Scan QRIS & Kirim Bukti",
                desc: "Bayar registrasi awal Rp 100.000 via QRIS resmi JRA lalu kirim bukti ke WA CS.",
              },
              {
                step: "03",
                title: "Terima Notifikasi HP",
                desc: "Admin mengaktifkan akun Anda dan mengirim info lokasi cafe hari Minggu ke HP Anda.",
              },
              {
                step: "04",
                title: "Hadir Minggu & Absensi",
                desc: "Ambil Kaos + ID Card di lokasi cafe dan lakukan check-in lewat halaman Absensi.",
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

      {/* faq section */}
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
            {FAQ_ITEMS.map((item, idx) => {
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

      {/* bottom cta banner */}
      <section className="px-4 sm:px-6 pb-16">
        <div className="max-w-6xl mx-auto rounded-3xl bg-slate-900 text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Siap Bergabung di Sesi Hari Minggu Ini?
            </h2>
            <p className="text-sm text-slate-300 max-w-xl">
              Daftarkan akun member Anda sekarang dan dapatkan Starter Kit Kaos + ID Card resmi Java Robotic Academy.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/trial-class"
              className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-colors"
            >
              Daftar Sekarang →
            </Link>
            <Link
              href="/absensi"
              className="px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm transition-colors"
            >
              Portal Absensi
            </Link>
          </div>
        </div>
      </section>

      {/* footer */}
      <footer className="mt-auto border-t border-slate-200 bg-slate-50 py-8 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-semibold text-slate-700">
            © 2026 Java Robotic Academy. All rights reserved.
          </span>
          <div className="flex items-center gap-5">
            <Link href="/trial-class" className="hover:text-slate-900">
              Pendaftaran
            </Link>
            <Link href="/absensi" className="hover:text-slate-900">
              Absensi Cafe
            </Link>
            <Link href="/admin" className="hover:text-slate-900">
              Admin Verifikasi
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
