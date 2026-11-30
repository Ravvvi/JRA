import { NextRequest, NextResponse } from "next/server";
import { supabase } from "../../../../lib/supabase";

// activate member status
export async function PATCH(
  _req: NextRequest,
  context: { params: Promise<{ memberId: string }> }
) {
  const { memberId } = await context.params;

  const { error } = await supabase
    .from("members")
    .update({ status: "ACTIVE", notified: true })
    .eq("member_id", memberId);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

// delete member record
export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ memberId: string }> }
) {
  const { memberId } = await context.params;

  const { error } = await supabase
    .from("members")
    .delete()
    .eq("member_id", memberId);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}