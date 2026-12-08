"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "../../components/Navbar";

function DaftarFormContent() {
  const searchParams = useSearchParams();

  const [step, setStep] = useState<"FORM" | "OTP" | "DONE">("FORM");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [packageTitle, setPackageTitle] = useState("Komunitas Premium");
  const [shirtSize, setShirtSize] = useState("L");
  const [regPriceAmount, setRegPriceAmount] = useState(100000);

  const [otpCode, setOtpCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [createdMember, setCreatedMember] = useState<{
    memberId: string;
    invoiceNumber: string;
  } | null>(null);

  const formatRupiah = (amount: number) =>
    "Rp " + new Intl.NumberFormat("id-ID").format(amount);

  const isPremium = packageTitle === "Komunitas Premium";
  const programAmount = isPremium ? 500000 : 50000;
  const totalAmount = regPriceAmount + programAmount;

  const regPriceFormatted = formatRupiah(regPriceAmount);
  const programPriceFormatted = formatRupiah(programAmount);
  const totalAmountFormatted = formatRupiah(totalAmount);

  // Otomatis pilih paket berdasarkan query ?package= dari /trial-class
  useEffect(() => {
    const pkgParam = searchParams.get("package");
    if (pkgParam === "komunitas-basic") {
      setPackageTitle("Komunitas Basic");
    } else if (pkgParam === "komunitas-premium") {
      setPackageTitle("Komunitas Premium");
    }
  }, [searchParams]);

  // Ambil nominal registrasi dinamis dari pengaturan website (/admin)
  useEffect(() => {
    const loadPrice = async () => {
      try {
        const res = await fetch("/api/site-settings", { cache: "no-store" });
        const data = await res.json();
        if (data.ok && typeof data.settings?.priceAmount === "number") {
          setRegPriceAmount(data.settings.priceAmount);
        }
      } catch {
        // default 100000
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
      // 1. Verifikasi kode OTP email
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

      // 2. Simpan data member baru ke database
      const regRes = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: cleanEmail,
          whatsapp: whatsapp.trim(),
          packageTitle,
          shirtSize,
          amount: `${totalAmountFormatted} (Reg. ${regPriceFormatted} + ${programPriceFormatted})`,
        }),
      });
      const regData = await regRes.json();

      if (!regRes.ok || !regData.ok) {
        setErrorMsg(
          regData.error ||
            "OTP valid, tetapi gagal menyimpan data pendaftaran."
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

  const buildWhatsappConfirmUrl = () => {
    const waAdmin = "6281234567890"; // Ganti dengan nomor WhatsApp CS JRC kamu
    const text = [
      `Halo Admin JavaRobotik Community (JRC), saya sudah menyelesaikan pendaftaran akun member:`,
      ``,
      `*ID Member:* ${createdMember?.memberId || "-"}`,
      `*No. Invoice:* ${createdMember?.invoiceNumber || "-"}`,
      `*Nama Lengkap:* ${fullName}`,
      `*Email:* ${email}`,
      `*Program:* ${packageTitle}`,
      `*Ukuran Kaos:* ${shirtSize}`,
      `*Rincian Biaya:* Registrasi (${regPriceFormatted}) + Paket (${programPriceFormatted})`,
      `*Total Transfer:* ${totalAmountFormatted}`,
      ``,
      `Berikut saya lampirkan bukti pembayaran QRIS-nya.`,
    ].join("\n");

    return `https://wa.me/${waAdmin}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
      <div className="space-y-1">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600">
          JavaRobotik Community
        </span>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {step === "FORM" && "Pendaftaran Akun Member"}
          {step === "OTP" && "Verifikasi Kode OTP Email"}
          {step === "DONE" && "Pendaftaran Berhasil!"}
        </h1>
        <p className="text-xs text-slate-500">
          {step === "FORM" &&
            "Lengkapi data diri Anda. Kode OTP 6 digit akan dikirimkan ke email untuk verifikasi."}
          {step === "OTP" &&
            `Masukkan 6 digit kode OTP yang dikirim ke ${email}.`}
          {step === "DONE" &&
            "Email terverifikasi. Lakukan pembayaran QRIS sesuai total di bawah dan kirim bukti bayar ke WhatsApp CS."}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pilihan Program
              </label>
              <select
                value={packageTitle}
                onChange={(e) => setPackageTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="Komunitas Basic">
                  Komunitas Basic (Rp 50.000 / pertemuan)
                </option>
                <option value="Komunitas Premium">
                  Komunitas Premium (Rp 500.000 — 1x bayar)
                </option>
              </select>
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

          {/* Rincian Biaya Fleksibel */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span>Registrasi Member (1x seumur hidup — Kaos + ID Card)</span>
              <span className="font-semibold text-slate-900">
                {regPriceFormatted}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>
                {isPremium
                  ? "Paket Komunitas Premium (1x bayar — 1 Robot Pribadi)"
                  : "Pertemuan Perdana Komunitas Basic"}
              </span>
              <span className="font-semibold text-slate-900">
                {programPriceFormatted}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
              <span className="font-bold text-slate-900">
                Total Pembayaran Awal
              </span>
              <span className="text-sm font-extrabold text-blue-700">
                {totalAmountFormatted}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 pt-0.5">
              {isPremium
                ? "*Untuk pertemuan berikutnya tidak perlu membayar biaya registrasi maupun biaya robot lagi."
                : "*Untuk pertemuan berikutnya cukup membayar biaya pertemuan Rp 50.000/sesi tanpa biaya registrasi lagi."}
            </p>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            {isLoading ? "Mengirim Kode OTP..." : "Kirim Kode OTP ke Email →"}
          </button>

          <div className="text-center pt-1">
            <Link
              href="/trial-class"
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              ← Kembali ke Pilihan Paket
            </Link>
          </div>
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
              : "Verifikasi OTP & Selesaikan Pendaftaran"}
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
              <span className="text-slate-600">Registrasi Member (1x):</span>
              <span className="font-semibold text-slate-800">
                {regPriceFormatted}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">{packageTitle}:</span>
              <span className="font-semibold text-slate-800">
                {programPriceFormatted}
              </span>
            </div>
            <div className="pt-2 border-t border-emerald-200/80 flex justify-between">
              <span className="font-bold text-slate-800">Total Pembayaran:</span>
              <span className="font-extrabold text-emerald-800">
                {totalAmountFormatted}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-4 text-center space-y-3 bg-slate-50">
            <span className="text-xs font-bold text-slate-800 block">
              Scan QRIS untuk Pembayaran ({totalAmountFormatted})
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/jra-qris.jpeg"
              alt="QRIS JavaRobotik Community"
              className="w-52 h-52 mx-auto rounded-xl object-contain bg-white border border-slate-200 p-2"
            />
            <p className="text-[11px] text-slate-500">
              Setelah transfer berhasil, klik tombol di bawah untuk mengirim bukti bayar ke WhatsApp CS agar akun member diaktifkan.
            </p>
          </div>

          <a
            href={buildWhatsappConfirmUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors"
          >
            Kirim Bukti Pembayaran via WhatsApp CS →
          </a>
        </div>
      )}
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