import { NextRequest, NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";

// verify member login and save attendance
export async function POST(req: NextRequest) {
  const { accountInput, passwordInput, sessionTier, sessionName, amount } =
    await req.json();

  const cleanInput = accountInput.trim().toLowerCase();

  const { data: member } = await supabase
    .from("members")
    .select("*")
    .or(`email.eq.${cleanInput},member_id.ilike.${accountInput.trim()}`)
    .maybeSingle();

  if (!member) {
    return NextResponse.json(
      { ok: false, reason: "Akun tidak ditemukan. Silakan daftar terlebih dahulu." },
      { status: 404 }
    );
  }

  if (member.password !== passwordInput) {
    return NextResponse.json(
      { ok: false, reason: "Password / PIN akun JRA salah." },
      { status: 401 }
    );
  }

  if (member.status !== "ACTIVE") {
    return NextResponse.json(
      {
        ok: false,
        reason:
          "Akun Anda masih berstatus PENDING (menunggu konfirmasi pembayaran Rp 100.000 oleh Admin).",
      },
      { status: 403 }
    );
  }

  await supabase.from("attendances").insert({
    member_id: member.member_id,
    full_name: member.full_name,
    session_tier: sessionTier,
    session_name: sessionName,
    amount,
  });

  return NextResponse.json({
    ok: true,
    member: {
      memberId: member.member_id,
      fullName: member.full_name,
      email: member.email,
      shirtSize: member.shirt_size,
      packageTitle: member.package_title,
    },
  });
}