import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");

  let query = supabase
    .from("jra_absensi")
    .select("*")
    .order("created_at", { ascending: false });

  if (date) {
    query = query.eq("session_date", date);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, records: data || [] });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const memberId = String(body.memberId || "").trim().toUpperCase();
    const fullName = String(body.fullName || "").trim();
    const sessionDate = String(body.sessionDate || "").trim();
    const notes = String(body.notes || "").trim();

    if (!memberId || !fullName || !sessionDate) {
      return NextResponse.json(
        { ok: false, error: "ID Member, Nama Lengkap, dan Tanggal wajib diisi." },
        { status: 400 }
      );
    }

    const { data: existing } = await supabase
      .from("jra_absensi")
      .select("id")
      .eq("member_id", memberId)
      .eq("session_date", sessionDate)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { ok: false, error: `ID ${memberId} sudah tercatat hadir pada ${sessionDate}.` },
        { status: 409 }
      );
    }

    const { error } = await supabase.from("jra_absensi").insert({
      member_id: memberId,
      full_name: fullName,
      session_date: sessionDate,
      status: "HADIR",
      notes,
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      message: `Absensi ${fullName} (${memberId}) untuk tanggal ${sessionDate} berhasil disimpan.`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Format data absensi tidak valid." },
      { status: 400 }
    );
  }
}