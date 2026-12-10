"use client";

import React, { useEffect, useState } from "react";
import { PROGRAM_PACKAGES, ProgramPackage } from "../../data/trialPackages";
import { ADMIN_WHATSAPP, normalizeWhatsAppNumber } from "../../lib/whatsapp";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPackageId: ProgramPackage["id"];
}

export default function CheckoutModal({
  isOpen,
  onClose,
  selectedPackageId,
}: CheckoutModalProps) {
  const [step, setStep] = useState<"form" | "qris">("form");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [shirtSize, setShirtSize] = useState("M (Dewasa)");

  const [memberId, setMemberId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [adminWhatsapp, setAdminWhatsapp] = useState(ADMIN_WHATSAPP);
  const [priceLabel, setPriceLabel] = useState("Rp 100.000");

  useEffect(() => {
    fetch("/api/site-settings", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.ok && data?.settings) {
          if (data.settings.adminWhatsapp) {
            setAdminWhatsapp(
              normalizeWhatsAppNumber(data.settings.adminWhatsapp)
            );
          }
          if (data.settings.priceLabel) {
            setPriceLabel(data.settings.priceLabel);
          }
        }
      })
      .catch(() => {});
  }, []);

  if (!isOpen) return null;

  const activePackage =
    PROGRAM_PACKAGES.find((p) => p.id === selectedPackageId) ||
    PROGRAM_PACKAGES[1];

  const triggerDeviceNotification = async (newId: string) => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    try {
      const permission =
        Notification.permission === "granted"
          ? "granted"
          : await Notification.requestPermission();
      if (permission === "granted") {
        new Notification("Pendaftaran JRA Berhasil Dibuat!", {
          body: `ID Member: ${newId}. Silakan selesaikan pembayaran QRIS ${priceLabel} & kirim bukti ke WA Admin.`,
        });
      }
    } catch {}
  };

  const handleProceedToQris = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const randomId = Math.floor(1000 + Math.random() * 9000);
    const newMemberId = `JRA-2026-${randomId}`;
    const newInvoice = `INV-JRA-${Date.now().toString().slice(-6)}`;

    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: newMemberId,
          invoiceNumber: newInvoice,
          fullName,
          email,
          password,
          whatsapp,
          shirtSize,
          packageTitle: activePackage.title,
          amount: priceLabel,
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.ok) {
        alert(
          "Gagal menyimpan ke Supabase: " + (result.error || res.statusText)
        );
        return;
      }

      setMemberId(newMemberId);
      setInvoiceNumber(newInvoice);
      triggerDeviceNotification(newMemberId);
      setStep("qris");
    } catch (err) {
      alert("Gagal menghubungi server API: " + String(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmAndOpenWa = () => {
    const msg = [
      `Halo Admin Java Robotic Academy, saya sudah melakukan *Pembayaran QRIS* untuk registrasi akun & Starter Kit:`,
      ``,
      `*No. Invoice:* ${invoiceNumber}`,
      `*ID Member JRA:* ${memberId}`,
      `*Nama Lengkap:* ${fullName}`,
      `*Email Akun:* ${email}`,
      `*No. WhatsApp:* ${whatsapp}`,
      `*Ukuran Kaos:* ${shirtSize}`,
      `*Pilihan Program:* ${activePackage.title}`,
      `*Nominal Transfer:* ${priceLabel} (Kaos + ID Card)`,
      ``,
      `Berikut saya lampirkan *foto bukti pembayaran QRIS*-nya. Mohon konfirmasi aktivasi akun serta info lokasi cafe untuk pertemuan hari Minggu berikutnya. Terima kasih!`,
    ].join("\n");

    window.open(
      `https://wa.me/${adminWhatsapp}?text=${encodeURIComponent(msg)}`,
      "_blank"
    );
  };

  const handleResetAndClose = () => {
    setStep("form");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base">
              {step === "form"
                ? "1. Buat Akun Member JRA"
                : "2. Scan QRIS & Konfirmasi Bukti Bayar"}
            </h3>
            <p className="text-xs text-slate-300">
              Registrasi Awal {priceLabel} (Include Kaos JRA + ID Card Member)
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="text-slate-400 hover:text-white text-xl leading-none cursor-pointer"
          >
            ×
          </button>
        </div>

        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs flex justify-between items-center">
          <div>
            <span className="font-bold text-slate-900 block">
              Starter Kit (Kaos {shirtSize} + ID Card)
            </span>
            <span className="text-slate-500">{activePackage.title}</span>
          </div>
          <span className="text-base font-extrabold text-slate-900">
            {priceLabel}
          </span>
        </div>

        {step === "form" ? (
          <form onSubmit={handleProceedToQris} className="p-6 space-y-4">
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-900 leading-relaxed">
              <strong>Info Pertemuan & Notifikasi:</strong> Pembagian{" "}
              <strong>Kaos + ID Card Member</strong> dan sesi pertemuan perdana
              dilaksanakan pada <strong>hari Minggu berikutnya</strong> di
              lokasi cafe yang akan diinfokan langsung ke nomor HP/WhatsApp
              Anda.
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap Siswa *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Arka Pratama"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Aktif (Untuk Login) *
                </label>
                <input
                  type="email"
                  required
                  placeholder="arka@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Buat Password / PIN Akun *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor WhatsApp / HP Aktif (Untuk Notifikasi) *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="0812xxxxxxxx"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ukuran Kaos *
                </label>
                <select
                  value={shirtSize}
                  onChange={(e) => setShirtSize(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:border-blue-600 focus:outline-none"
                >
                  <option value="S (Anak)">S (Anak)</option>
                  <option value="M (Anak)">M (Anak)</option>
                  <option value="L (Anak)">L (Anak)</option>
                  <option value="S (Dewasa)">S (Dewasa)</option>
                  <option value="M (Dewasa)">M (Dewasa)</option>
                  <option value="L (Dewasa)">L (Dewasa)</option>
                  <option value="XL (Dewasa)">XL (Dewasa)</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-sm font-semibold cursor-pointer"
              >
                {isSubmitting ? "Menyimpan..." : "Lanjut ke Pembayaran QRIS →"}
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6 text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-xs">
              <span className="font-mono font-bold bg-slate-100 px-2.5 py-1 rounded border border-slate-300">
                {invoiceNumber}
              </span>
              <span className="font-mono font-bold bg-blue-50 text-blue-800 px-2.5 py-1 rounded border border-blue-200">
                {memberId}
              </span>
            </div>

            <div className="bg-white border-2 border-slate-900 rounded-2xl p-3 inline-block shadow-sm">
              <img
                src="/images/jra-qris.jpeg"
                alt="QRIS Java Robotic Academy"
                className="w-64 h-auto max-h-80 object-contain mx-auto rounded-lg"
              />
              <p className="text-[11px] font-bold text-slate-800 mt-2">
                JAVA ROBOTIC ACADEMY — {priceLabel}
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-left text-xs text-amber-950 space-y-1">
              <p className="font-bold">Langkah Konfirmasi & Notifikasi HP:</p>
              <p>
                1. Scan QRIS di atas & bayar sebesar{" "}
                <strong>{priceLabel}</strong>.
              </p>
              <p>
                2. Klik tombol di bawah untuk{" "}
                <strong>mengirim bukti bayar ke WhatsApp CS</strong>.
              </p>
              <p>
                3. Setelah diverifikasi, admin akan mengirimkan{" "}
                <strong>
                  notifikasi konfirmasi & lokasi cafe hari Minggu berikutnya
                </strong>{" "}
                langsung ke HP Anda.
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleConfirmAndOpenWa}
                className="w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold cursor-pointer shadow-sm"
              >
                Saya Sudah Bayar — Kirim Bukti ke WA CS →
              </button>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-2 px-4 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Tutup Jendela
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}