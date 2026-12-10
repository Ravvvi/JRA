import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

function generateMemberId() {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `JRA-${year}-${randomDigits}`;
}

function generateInvoiceNumber() {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `INV-JRA-${randomDigits}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || body.memberEmail || body.member_email || "")
      .trim()
      .toLowerCase();
    const otpCode = String(
      body.otp || body.otpCode || body.otp_code || body.code || ""
    )
      .replace(/\D/g, "")
      .trim();

    if (!email || !otpCode) {
      return NextResponse.json(
        { ok: false, error: "Email dan kode OTP wajib diisi." },
        { status: 400 }
      );
    }

    const { data: otpRecord, error: otpError } = await supabase
      .from("jrc_email_otps")
      .select("*")
      .eq("email", email)
      .eq("otp_code", otpCode)
      .eq("verified", false)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (otpError || !otpRecord) {
      return NextResponse.json(
        { ok: false, error: "Kode OTP salah atau sudah kedaluwarsa." },
        { status: 400 }
      );
    }

    await supabase
      .from("jrc_email_otps")
      .update({ verified: true })
      .eq("id", otpRecord.id);

    const memberId = String(body.member_id || body.memberId || generateMemberId()).trim();
    const invoiceNumber = String(
      body.invoice_number || body.invoiceNumber || generateInvoiceNumber()
    ).trim();
    const cleanAmount = Number(String(body.amount || "100000").replace(/\D/g, "")) || 100000;
    const packageId = String(body.package_id || body.packageId || "komunitas-basic").trim();
    const packageTitle = String(
      body.package_title || body.packageTitle || "Komunitas Basic"
    ).trim();

    const { data: member, error: insertError } = await supabase
      .from("members")
      .insert({
        member_id: memberId,
        invoice_number: invoiceNumber,
        full_name: String(body.full_name || body.fullName || "").trim(),
        email,
        whatsapp: String(body.whatsapp || body.phone || "").trim(),
        package_id: packageId,
        package_title: packageTitle,
        shirt_size: String(body.shirt_size || body.shirtSize || "Dewasa L").trim(),
        amount: cleanAmount,
        status: "PENDING",
      })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json(
        { ok: false, error: insertError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      member,
      member_id: member.member_id,
      invoice_number: member.invoice_number,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memverifikasi OTP.";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500 }
    );
  }
}