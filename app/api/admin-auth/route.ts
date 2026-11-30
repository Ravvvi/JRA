import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const COOKIE_NAME = "jra_admin_session";

export async function GET() {
  const cookieStore = await cookies();
  const session = cookieStore.get(COOKIE_NAME)?.value;
  const expectedSecret = process.env.ADMIN_SESSION_SECRET || "jra-secret-fallback";

  if (session === expectedSecret) {
    return NextResponse.json({ authenticated: true });
  }
  return NextResponse.json({ authenticated: false }, { status: 401 });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const accessCode = String(body.accessCode || "").trim();

    const validUser = process.env.ADMIN_USERNAME || "adminjra";
    const validPass = process.env.ADMIN_PASSWORD || "JraBandung2026!";
    const validCode = process.env.ADMIN_ACCESS_CODE || "202688";
    const sessionSecret = process.env.ADMIN_SESSION_SECRET || "jra-secret-fallback";

    if (
      username !== validUser ||
      password !== validPass ||
      accessCode !== validCode
    ) {
      return NextResponse.json(
        { ok: false, error: "Username, Password, atau Kode Akses Admin salah." },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE_NAME, sessionSecret, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Request login tidak valid." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE_NAME);
  return res;
}