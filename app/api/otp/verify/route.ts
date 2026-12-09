import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const otpCode = String(body.otpCode || "").trim();

    const { data, error } = await supabase
      .from("jrc_email_otps")
      .select("*")
      .eq("email", email)
      .eq("otp_code", otpCode)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { ok: false, error: "Kode OTP salah atau tidak ditemukan." },
        { status: 400 }
      );
    }

    if (new Date(data.expires_at).getTime() < Date.now()) {
      await supabase.from("jrc_email_otps").delete().eq("id", data.id);
      return NextResponse.json(
        { ok: false, error: "Kode OTP sudah kedaluwarsa. Silakan kirim ulang OTP." },
        { status: 400 }
      );
    }

    await supabase.from("jrc_email_otps").delete().eq("id", data.id);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Gagal memverifikasi kode OTP." },
      { status: 500 }
    );
  }
}