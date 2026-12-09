import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const fullName = String(body.fullName || "Calon Member").trim();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { ok: false, error: "Alamat email tidak valid." },
        { status: 400 }
      );
    }

    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (!smtpUser || !smtpPass) {
      return NextResponse.json(
        {
          ok: false,
          error: "Konfigurasi SMTP_USER dan SMTP_PASS belum tersedia.",
        },
        { status: 500 }
      );
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    await supabase.from("jrc_email_otps").delete().eq("email", email);

    const { error: dbError } = await supabase.from("jrc_email_otps").insert({
      email,
      otp_code: otpCode,
      expires_at: expiresAt,
      verified: false,
    });

    if (dbError) {
      return NextResponse.json(
        { ok: false, error: "Gagal menyimpan OTP ke database: " + dbError.message },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `"JavaRobotik Community" <${smtpUser}>`,
      to: email,
      subject: `${otpCode} adalah Kode Verifikasi Akun JavaRobotik Anda`,
      html: `
        <div style="font-family: Ubuntu, Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
          <h2 style="color: #0f172a; margin-bottom: 8px;">Halo, ${fullName}!</h2>
          <p style="color: #475569; font-size: 14px;">Gunakan kode OTP berikut untuk menyelesaikan pendaftaran akun member <strong>JavaRobotik Community (JRC)</strong>:</p>
          <div style="margin: 24px 0; padding: 16px; background: #eff6ff; border-radius: 12px; text-align: center;">
            <span style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #1d4ed8;">${otpCode}</span>
          </div>
          <p style="color: #64748b; font-size: 12px;">Kode berlaku selama 10 menit. Jangan bagikan kode ini kepada siapa pun.</p>
        </div>
      `,
    });

    return NextResponse.json({
      ok: true,
      message: `Kode OTP 6 digit telah dikirim ke ${email}. Silakan cek Inbox atau folder Spam.`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal mengirim email OTP.";
    return NextResponse.json(
      { ok: false, error: "Gagal mengirim email OTP: " + message },
      { status: 500 }
    );
  }
}