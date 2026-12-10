import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { ADMIN_WHATSAPP, normalizeWhatsAppNumber } from "@/lib/whatsapp";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const DEFAULT_SETTINGS = {
  logoUrl: "",
  adminWhatsapp: ADMIN_WHATSAPP,
  priceLabel: "Rp 100.000",
  priceAmount: 100000,
  nextMeetSchedule: "Minggu, Pukul 13.00 - 15.00 WIB - Cafe Partner Bandung",
  nextMeetCategories: [
    "Basic Electronics & Sensor",
    "Mikrokontroler ESP32 / Arduino",
    "Logika Pemrograman Robot",
  ],
  packages: [
    {
      id: "basic",
      title: "Kelas Komunitas Cafe (Basic)",
      status: "READY",
      description: "Pengenalan komponen dasar, sensor, dan rakit rangkaian pertama.",
    },
    {
      id: "premium",
      title: "Kelas Komunitas Cafe (Premium)",
      status: "READY",
      description: "Pemrograman mikrokontroler, kontrol aktuator, dan proyek mini.",
    },
    {
      id: "iot-advanced",
      title: "Kelas IoT & Otomasi Lanjutan",
      status: "COMING_SOON",
      description: "Integrasi Wi-Fi, dashboard kontrol HP, dan sistem otomatis.",
    },
  ],
  galleryImages: [],
};

export async function GET() {
  try {
    const { data, error } = await supabase
      .from("jra_site_settings")
      .select("*")
      .eq("id", "main")
      .single();

    if (error || !data) {
      return NextResponse.json({ ok: true, settings: DEFAULT_SETTINGS });
    }

    const normalizedWhatsapp = normalizeWhatsAppNumber(
      data.admin_whatsapp || ADMIN_WHATSAPP
    );

    return NextResponse.json({
      ok: true,
      settings: {
        logoUrl: data.logo_url || "",
        adminWhatsapp: normalizedWhatsapp,
        priceLabel: data.price_label,
        priceAmount: data.price_amount,
        nextMeetSchedule: data.next_meet_schedule,
        nextMeetCategories: data.next_meet_categories || [],
        packages: data.packages || [],
        galleryImages: Array.isArray(data.gallery_images)
          ? data.gallery_images.slice(0, 5)
          : [],
      },
    });
  } catch {
    return NextResponse.json({ ok: true, settings: DEFAULT_SETTINGS });
  }
}

export async function PUT(req: Request) {
  const cookieStore = await cookies();
  const session = cookieStore.get("jra_admin_session")?.value;
  const expectedSecret = process.env.ADMIN_SESSION_SECRET || "jra-secret-fallback";

  if (session !== expectedSecret) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const cleanGallery = Array.isArray(body.galleryImages)
      ? body.galleryImages.slice(0, 5)
      : [];
    const normalizedWhatsapp = normalizeWhatsAppNumber(
      body.adminWhatsapp || body.admin_whatsapp || ADMIN_WHATSAPP
    );

    const { error } = await supabase
      .from("jra_site_settings")
      .upsert({
        id: "main",
        logo_url: String(body.logoUrl || ""),
        admin_whatsapp: normalizedWhatsapp,
        price_label: String(body.priceLabel || "Rp 100.000"),
        price_amount: Number(body.priceAmount || 100000),
        next_meet_schedule: String(body.nextMeetSchedule || ""),
        next_meet_categories: Array.isArray(body.nextMeetCategories)
          ? body.nextMeetCategories
          : [],
        packages: Array.isArray(body.packages) ? body.packages : [],
        gallery_images: cleanGallery,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Data pengaturan tidak valid." },
      { status: 400 }
    );
  }
}