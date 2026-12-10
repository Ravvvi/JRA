import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

function generateMemberId() {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `JRC-${year}-${randomDigits}`;
}

function generateInvoiceNumber() {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `INV-JRC-${randomDigits}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const memberId = String(body.member_id || body.memberId || generateMemberId()).trim();
    const invoiceNumber = String(
      body.invoice_number || body.invoiceNumber || generateInvoiceNumber()
    ).trim();

    const payload = {
      member_id: memberId,
      invoice_number: invoiceNumber,
      full_name: String(body.full_name || body.fullName || "").trim(),
      email: String(body.email || "").trim().toLowerCase(),
      whatsapp: String(body.whatsapp || body.phone || "").trim(),
      package_id: String(body.package_id || body.packageId || "komunitas-basic").trim(),
      shirt_size: String(body.shirt_size || body.shirtSize || "Dewasa L").trim(),
      amount: Number(body.amount || 100000),
      status: String(body.status || "PENDING").trim(),
    };

    const { data, error } = await supabase
      .from("members")
      .insert(payload)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      member: data,
      member_id: data.member_id,
      invoice_number: data.invoice_number,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal menyimpan data member.";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500 }
    );
  }
}