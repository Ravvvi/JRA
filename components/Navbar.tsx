"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/jra-logo.jpeg"
            alt="Logo Java Robotic Academy"
            className="w-9 h-9 rounded-xl object-cover shadow-xs"
          />
          <div className="leading-tight">
            <span className="font-extrabold text-slate-900 text-base block tracking-tight">
              Java Robotic
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 block">
              Academy
            </span>
          </div>
        </Link>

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
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/trial-class"
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors"
          >
            Daftar Member →
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
          aria-label="Menu"
        >
          {mobileMenuOpen ? "✕" : "☰"}
        </button>
      </div>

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