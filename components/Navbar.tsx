"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function Navbar() {
  // mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* brand logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-extrabold text-sm tracking-tighter shadow-xs">
            JRA
          </div>
          <div className="leading-tight">
            <span className="font-extrabold text-slate-900 text-base block tracking-tight">
              Java Robotic
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 block">
              Academy
            </span>
          </div>
        </Link>

        {/* desktop navigation */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
          <Link href="/#program" className="hover:text-slate-900 transition-colors">
            Program
          </Link>
          <Link href="/#kurikulum" className="hover:text-slate-900 transition-colors">
            Materi
          </Link>
          <Link href="/#alur-daftar" className="hover:text-slate-900 transition-colors">
            Cara Gabung
          </Link>
          <Link href="/#faq" className="hover:text-slate-900 transition-colors">
            FAQ
          </Link>
          <Link href="/absensi" className="hover:text-slate-900 transition-colors">
            Absensi Cafe
          </Link>
          <Link
            href="/admin"
            className="text-slate-400 hover:text-slate-700 text-xs font-medium transition-colors"
          >
            Admin
          </Link>
        </nav>

        {/* desktop action buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/absensi"
            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            Check-in Cafe
          </Link>
          <Link
            href="/trial-class"
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors"
          >
            Daftar Member →
          </Link>
        </div>

        {/* mobile toggle button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
          aria-label="Menu"
        >
          {mobileMenuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-3 text-sm font-semibold text-slate-700">
          <Link
            href="/#program"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5"
          >
            Program Belajar
          </Link>
          <Link
            href="/#kurikulum"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5"
          >
            Materi Praktik
          </Link>
          <Link
            href="/#alur-daftar"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5"
          >
            Cara Gabung
          </Link>
          <Link
            href="/#faq"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5"
          >
            FAQ
          </Link>
          <Link
            href="/absensi"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5"
          >
            Absensi Cafe
          </Link>
          <Link
            href="/admin"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1.5 text-slate-400 text-xs"
          >
            Panel Admin
          </Link>
          <div className="pt-2">
            <Link
              href="/trial-class"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
            >
              Daftar Member Sekarang →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}