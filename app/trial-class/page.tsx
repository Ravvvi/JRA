"use client";

import React, { useState } from "react";
import { ProgramCategory, ProgramPackage } from "../../data/trialPackages";
import Navbar from "../../components/Navbar";
import JraPackageSelector from "../../components/trial-class/JraPackagesSelector";
import FeatureMatrixTable from "../../components/trial-class/FeatureMatrixTable";
import CheckoutModal from "../../components/trial-class/CheckoutModal";

export default function TrialClassPage() {
  // package selection state
  const [selectedCategory, setSelectedCategory] =
    useState<ProgramCategory>("komunitas");
  const [selectedPackageId, setSelectedPackageId] =
    useState<ProgramPackage["id"]>("komunitas-premium");
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* global navbar */}
      <Navbar />

      {/* hero section */}
      <section className="max-w-4xl mx-auto text-center pt-12 pb-10 px-4">
        <span className="inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold mb-3">
          Registrasi Awal Rp 100.000 (Include Kaos JavaRobotik + ID Card)
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-3">
          Pilih Paket Belajar Robotika Anda
        </h1>
        <p className="text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Gabung kelas komunitas setiap hari Minggu di cafe partner (Basic 1
          robot per kelompok atau Premium 1 orang 1 robot dibawa pulang) maupun
          sesi private 1-on-1 ke rumah.
        </p>
      </section>

      {/* selector card */}
      <section className="px-4 sm:px-6">
        <JraPackageSelector
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          selectedPackageId={selectedPackageId}
          onSelectPackage={setSelectedPackageId}
          onOpenCheckout={() => setIsCheckoutOpen(true)}
        />
      </section>

      {/* feature comparison table */}
      <section className="px-4 sm:px-6">
        <FeatureMatrixTable />
      </section>

      {/* qris checkout modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        selectedPackageId={selectedPackageId}
      />
    </main>
  );
}