"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "../../components/Navbar";

function DaftarFormContent() {
  const searchParams = useSearchParams();

  // Mode: "REGISTER" (Buat Akun Baru) | "SESSION" (Sudah Punya Akun -> Bayar Sesi/Paket)
  const [mode, setMode] = useState<"REGISTER" | "SESSION">("REGISTER");

  // State Pembuatan Akun Baru
  const [step, setStep] = useState<"FORM" | "OTP" | "DONE">("FORM");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [shirtSize, setShirtSize] = useState("L");
  const [regPriceLabel, setRegPriceLabel] = useState("Rp 100.000");

  const [otpCode, setOtpCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [createdMember, setCreatedMember] = useState<{
    memberId: string;
    invoiceNumber: string;
  } | null>(null);

  // State Bayar Sesi / Paket (Member yang Sudah Punya Akun)
  const [existingMemberId, setExistingMemberId] = useState("");
  const [existingName, setExistingName] = useState("");
  const [sessionPackage, setSessionPackage] = useState("Komunitas Basic");
  const [sessionSubmitted, setSessionSubmitted] = useState(false);

  const isPremiumSession = sessionPackage === "Komunitas Premium";
  const sessionPriceLabel = isPremiumSession
    ? "Rp 500.000 (1x Bayar — 1 Robot Pribadi)"
    : "Rp 50.000 (1x Pertemuan)";

  useEffect(() => {
    const pkgParam = searchParams.get("package");
    const modeParam = searchParams.get("mode");
    if (modeParam === "session") {
      setMode("SESSION");
    }
    if (pkgParam === "komunitas-basic") {
      setSessionPackage("Komunitas Basic");
    } else if (pkgParam === "komunitas-premium") {
      setSessionPackage("Komunitas Premium");
    }
  }, [searchParams]);

  useEffect(() => {
    const loadPrice = async () => {
      try {
        const res = await fetch("/api/site-settings", { cache: "no-store" });
        const data = await res.json();
        if (data.ok && data.settings?.priceLabel) {
          setRegPriceLabel(data.settings.priceLabel);
        }
      } catch {
        // default Rp 100.000
      }
    };
    loadPrice();
  }, []);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          fullName: fullName.trim(),
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Gagal mengirim kode OTP ke email.");
        return;
      }

      setInfoMsg(
        data.message ||
          `Kode OTP 6 digit telah dikirim ke ${email.trim().toLowerCase()}`
      );
      setStep("OTP");
    } catch {
      setErrorMsg("Terjadi gangguan jaringan saat mengirim OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    try {
      const verifyRes = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          otpCode: otpCode.trim(),
        }),
      });
      const verifyData = await verifyRes.json();

      if (!verifyRes.ok || !verifyData.ok) {
        setErrorMsg(
          verifyData.error || "Kode OTP salah atau sudah kedaluwarsa."
        );
        return;
      }

      const regRes = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: cleanEmail,
          whatsapp: whatsapp.trim(),
          packageTitle: "Registrasi Member Baru",
          shirtSize,
          amount: regPriceLabel,
        }),
      });
      const regData = await regRes.json();

      if (!regRes.ok || !regData.ok) {
        setErrorMsg(
          regData.error || "OTP valid, tetapi gagal menyimpan data pendaftaran."
        );
        return;
      }

      setCreatedMember({
        memberId: regData.member?.memberId || "-",
        invoiceNumber: regData.member?.invoiceNumber || "-",
      });
      setStep("DONE");
    } catch {
      setErrorMsg("Terjadi kesalahan saat memverifikasi kode OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  const waAdmin = "6281234567890"; // Ganti dengan nomor WhatsApp CS JRC kamu

  const buildRegisterWaUrl = () => {
    const text = [
      `Halo Admin JavaRobotik Community (JRC), saya sudah membuat akun member baru:`,
      ``,
      `*ID Member:* ${createdMember?.memberId || "-"}`,
      `*No. Invoice:* ${createdMember?.invoiceNumber || "-"}`,
      `*Nama Lengkap:* ${fullName}`,
      `*Email:* ${email}`,
      `*Ukuran Kaos:* ${shirtSize}`,
      `*Biaya Registrasi Akun:* ${regPriceLabel}`,
      ``,
      `Berikut saya lampirkan bukti pembayaran registrasi QRIS-nya.`,
    ].join("\n");

    return `https://wa.me/${waAdmin}?text=${encodeURIComponent(text)}`;
  };

  const buildSessionWaUrl = () => {
    const text = [
      `Halo Admin JavaRobotik Community (JRC), saya member terdaftar ingin konfirmasi pembayaran sesi/paket:`,
      ``,
      `*ID Member JRC:* ${existingMemberId.trim().toUpperCase()}`,
      `*Nama Lengkap:* ${existingName.trim()}`,
      `*Paket Dipilih:* ${sessionPackage}`,
      `*Nominal Transfer:* ${sessionPriceLabel}`,
      ``,
      `Berikut saya lampirkan bukti pembayaran QRIS-nya.`,
    ].join("\n");

    return `https://wa.me/${waAdmin}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
      {/* Switcher: Buat Akun Baru vs Sudah Punya Akun */}
      <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-100 border border-slate-200/80 text-xs font-bold">
        <button
          type="button"
          onClick={() => {
            setMode("REGISTER");
            setErrorMsg("");
          }}
          className={`py-2.5 rounded-xl transition-all cursor-pointer ${
            mode === "REGISTER"
              ? "bg-white text-slate-900 shadow-2xs"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          1. Buat Akun Baru
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("SESSION");
            setErrorMsg("");
          }}
          className={`py-2.5 rounded-xl transition-all cursor-pointer ${
            mode === "SESSION"
              ? "bg-white text-blue-700 shadow-2xs"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          2. Sudah Punya Akun (Bayar Sesi)
        </button>
      </div>

      {/* MODE 1: PEMBUATAN AKUN MEMBER BARU */}
      {mode === "REGISTER" && (
        <>
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600">
              Registrasi Akun Member (1x Seumur Hidup)
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {step === "FORM" && "Buat Akun Member JRC"}
              {step === "OTP" && "Verifikasi Kode OTP Email"}
              {step === "DONE" && "Akun Member Berhasil Dibuat!"}
            </h1>
            <p className="text-xs text-slate-500">
              {step === "FORM" &&
                `Biaya registrasi ${regPriceLabel} (1x bayar) untuk pembuatan akun resmi, Kaos JRC, dan ID Card. Setelah punya akun, Anda cukup membayar biaya sesi saja.`}
              {step === "OTP" &&
                `Masukkan 6 digit kode OTP yang dikirim ke ${email}.`}
              {step === "DONE" &&
                "Email terverifikasi. Selesaikan pembayaran registrasi akun untuk mengaktifkan ID Member Anda."}
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {errorMsg}
            </div>
          )}

          {infoMsg && step === "OTP" && (
            <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-800">
              {infoMsg}
            </div>
          )}

          {step === "FORM" && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nama lengkap peserta"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Alamat Email Aktif (Untuk Kode OTP)
                </label>
                <input
                  type="email"
                  required
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor WhatsApp Aktif
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="0812xxxxxxxx"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Ukuran Kaos Starter Kit
                  </label>
                  <select
                    value={shirtSize}
                    onChange={(e) => setShirtSize(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="Anak S">Anak S</option>
                    <option value="Anak M">Anak M</option>
                    <option value="Anak L">Anak L</option>
                    <option value="S">Dewasa S</option>
                    <option value="M">Dewasa M</option>
                    <option value="L">Dewasa L</option>
                    <option value="XL">Dewasa XL</option>
                  </select>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium">
                  Biaya Pembuatan Akun + Kaos & ID Card:
                </span>
                <span className="font-extrabold text-blue-700">
                  {regPriceLabel}
                </span>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                {isLoading
                  ? "Mengirim Kode OTP..."
                  : "Kirim Kode OTP ke Email →"}
              </button>
            </form>
          )}

          {step === "OTP" && (
            <form onSubmit={handleVerifyAndRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Kode OTP (6 Digit)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-center font-mono text-xl font-extrabold tracking-[0.4em] text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || otpCode.length < 6}
                className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                {isLoading
                  ? "Memverifikasi OTP..."
                  : "Verifikasi OTP & Buat Akun"}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setStep("FORM")}
                  className="text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
                >
                  ← Ubah Email / Data
                </button>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={isLoading}
                  className="text-blue-600 hover:text-blue-700 font-bold cursor-pointer"
                >
                  Kirim Ulang OTP
                </button>
              </div>
            </form>
          )}

          {step === "DONE" && createdMember && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">ID Member JRC:</span>
                  <span className="font-mono font-extrabold text-slate-900">
                    {createdMember.memberId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">No. Invoice:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {createdMember.invoiceNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Registrasi Akun:</span>
                  <span className="font-extrabold text-emerald-800">
                    {regPriceLabel}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4 text-center space-y-3 bg-slate-50">
                <span className="text-xs font-bold text-slate-800 block">
                  Scan QRIS Registrasi Akun ({regPriceLabel})
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/jra-qris.jpeg"
                  alt="QRIS JavaRobotik Community"
                  className="w-52 h-52 mx-auto rounded-xl object-contain bg-white border border-slate-200 p-2"
                />
                <p className="text-[11px] text-slate-500">
                  Simpan <strong>ID Member ({createdMember.memberId})</strong> Anda. Setelah akun aktif, Anda cukup masuk ke tab <strong>"Sudah Punya Akun (Bayar Sesi)"</strong> untuk membayar sesi pertemuan.
                </p>
              </div>

              <a
                href={buildRegisterWaUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors"
              >
                Kirim Bukti Registrasi via WhatsApp CS →
              </a>
            </div>
          )}
        </>
      )}

      {/* MODE 2: SUDAH PUNYA AKUN -> BAYAR SESI / PAKET SAJA */}
      {mode === "SESSION" && (
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600">
              Khusus Member Terdaftar
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Pembayaran Sesi / Paket Kelas
            </h1>
            <p className="text-xs text-slate-500">
              Sudah punya akun member JRC? Masukkan ID Member Anda dan pilih paket kelas tanpa perlu membayar registrasi lagi.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSessionSubmitted(true);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ID Member JRC
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: JRC-2026-0001"
                value={existingMemberId}
                onChange={(e) => {
                  setExistingMemberId(e.target.value);
                  setSessionSubmitted(false);
                }}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-mono font-bold uppercase text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Lengkap Member
              </label>
              <input
                type="text"
                required
                placeholder="Masukkan nama sesuai akun terdaftar"
                value={existingName}
                onChange={(e) => {
                  setExistingName(e.target.value);
                  setSessionSubmitted(false);
                }}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pilih Paket Sesi
              </label>
              <select
                value={sessionPackage}
                onChange={(e) => {
                  setSessionPackage(e.target.value);
                  setSessionSubmitted(false);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="Komunitas Basic">
                  Komunitas Basic — Rp 50.000 / pertemuan
                </option>
                <option value="Komunitas Premium">
                  Komunitas Premium — Rp 500.000 (1x Bayar — 1 Robot Pribadi)
                </option>
              </select>
            </div>

            <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center justify-between text-xs">
              <span className="text-blue-950 font-semibold">
                Total Bayar Sesi (Tanpa Registrasi):
              </span>
              <span className="font-extrabold text-blue-700">
                {sessionPriceLabel}
              </span>
            </div>

            {!sessionSubmitted && (
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Tampilkan QRIS Pembayaran Sesi →
              </button>
            )}
          </form>

          {sessionSubmitted && (
            <div className="space-y-4 pt-2">
              <div className="rounded-2xl border border-slate-200 p-4 text-center space-y-3 bg-slate-50">
                <span className="text-xs font-bold text-slate-800 block">
                  Scan QRIS untuk {sessionPackage} ({sessionPriceLabel})
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/jra-qris.jpeg"
                  alt="QRIS JavaRobotik Community"
                  className="w-52 h-52 mx-auto rounded-xl object-contain bg-white border border-slate-200 p-2"
                />
                <p className="text-[11px] text-slate-500">
                  Kirimkan bukti transfer beserta ID Member{" "}
                  <strong>{existingMemberId.toUpperCase()}</strong> ke WhatsApp CS untuk konfirmasi kehadiran sesi.
                </p>
              </div>

              <a
                href={buildSessionWaUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors"
              >
                Konfirmasi Pembayaran Sesi ke WhatsApp CS →
              </a>
            </div>
          )}
        </div>
      )}

      <div className="text-center pt-1 border-t border-slate-100">
        <Link
          href="/trial-class"
          className="text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          ← Kembali ke Detail Paket Belajar
        </Link>
      </div>
    </div>
  );
}

export default function DaftarPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="text-xs text-slate-500">
              Memuat formulir pendaftaran...
            </div>
          }
        >
          <DaftarFormContent />
        </Suspense>
      </main>
    </div>
  );
}