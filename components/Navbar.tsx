"use client";

import React from "react";
import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900"
        >
          Java Robotic <span className="text-blue-600">Academy</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
          <Link href="/" className="hover:text-slate-900 transition-colors">
            Beranda
          </Link>
          <a href="#program" className="hover:text-slate-900 transition-colors">
            Program
          </a>
          <a href="#kurikulum" className="hover:text-slate-900 transition-colors">
            Kurikulum
          </a>
          <a href="#alur-daftar" className="hover:text-slate-900 transition-colors">
            Alur Daftar
          </a>
          <a href="#faq" className="hover:text-slate-900 transition-colors">
            FAQ
          </a>
        </nav>

        <Link
          href="/trial-class"
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
        >
          Daftar
        </Link>
      </div>
    </header>
  );
}