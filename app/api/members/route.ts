import { NextRequest, NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";

export async function GET() {
  const { data, error } = await supabase
    .from("members")
    .select(
      "member_id, invoice_number, full_name, email, whatsapp, shirt_size, package_title, amount, status, notified, registered_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("SUPABASE GET ERROR:", error);
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  const members = (data || []).map((m) => ({
    memberId: m.member_id,
    invoiceNumber: m.invoice_number,
    fullName: m.full_name,
    email: m.email,
    whatsapp: m.whatsapp,
    shirtSize: m.shirt_size,
    packageTitle: m.package_title,
    amount: m.amount,
    status: m.status,
    notified: m.notified,
    registeredAt: m.registered_at,
  }));

  return NextResponse.json({ ok: true, members });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const { error } = await supabase.from("members").insert({
      member_id: body.memberId,
      invoice_number: body.invoiceNumber,
      full_name: body.fullName,
      email: body.email.trim().toLowerCase(),
      password: body.password,
      whatsapp: body.whatsapp,
      shirt_size: body.shirtSize,
      package_title: body.packageTitle,
      amount: body.amount || "Rp 100.000",
      status: "PENDING",
      notified: false,
      registered_at: new Date().toLocaleString("id-ID"),
    });

    if (error) {
      console.error("SUPABASE INSERT ERROR:", error);
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown server error";
    console.error("API POST /members CRASH:", message);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}