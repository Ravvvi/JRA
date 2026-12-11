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
      title: "Komunitas Basic",
      status: "READY",
      description: "Belajar kolaboratif berkelompok setiap hari Minggu di cafe.",
    },
    {
      id: "premium",
      title: "Komunitas Premium",
      status: "READY",
      description:
        "Biaya Rp 500.000 (1x bayar di awal) — peserta mendapat 1 robot sendiri yang diberikan langsung untuk dibawa pulang.",
    },
    {
      id: "iot-advanced",
      title: "Private Course",
      status: "COMING_SOON",
      description:
        "Pendampingan eksklusif satu siswa satu coach langsung di rumah Anda. Segera hadir!",
    },
  ],
  galleryImages: [],
};

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

export async function GET() {
  try {
    const { data, error } = await supabase
      .from("jra_site_settings")
      .select("*")
      .eq("id", "main")
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json(
        { ok: true, settings: DEFAULT_SETTINGS },
        { headers: NO_CACHE_HEADERS }
      );
    }

    const normalizedWhatsapp = normalizeWhatsAppNumber(
      data.admin_whatsapp || ADMIN_WHATSAPP
    );

    return NextResponse.json(
      {
        ok: true,
        settings: {
          logoUrl: data.logo_url || "",
          adminWhatsapp: normalizedWhatsapp,
          priceLabel: data.price_label || DEFAULT_SETTINGS.priceLabel,
          priceAmount:
            typeof data.price_amount === "number"
              ? data.price_amount
              : Number(data.price_amount || DEFAULT_SETTINGS.priceAmount),
          nextMeetSchedule:
            data.next_meet_schedule || DEFAULT_SETTINGS.nextMeetSchedule,
          nextMeetCategories: Array.isArray(data.next_meet_categories)
            ? data.next_meet_categories
            : [],
          packages: Array.isArray(data.packages) ? data.packages : [],
          galleryImages: Array.isArray(data.gallery_images)
            ? data.gallery_images.slice(0, 5)
            : [],
        },
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: true, settings: DEFAULT_SETTINGS },
      { headers: NO_CACHE_HEADERS }
    );
  }
}

export async function PUT(req: Request) {
  const cookieStore = await cookies();
  const session = cookieStore.get("jra_admin_session")?.value;
  const expectedSecret =
    process.env.ADMIN_SESSION_SECRET || "jra-secret-fallback";

  if (session !== expectedSecret) {
    return NextResponse.json(
      { ok: false, error: "Sesi admin habis, silakan login ulang." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const cleanGallery = Array.isArray(body.galleryImages)
      ? body.galleryImages.slice(0, 5)
      : [];
    const normalizedWhatsapp = normalizeWhatsAppNumber(
      body.adminWhatsapp || body.admin_whatsapp || ADMIN_WHATSAPP
    );

    const payload = {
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
    };

    const { error } = await supabase
      .from("jra_site_settings")
      .upsert(payload, { onConflict: "id" });

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      settings: {
        logoUrl: payload.logo_url,
        adminWhatsapp: payload.admin_whatsapp,
        priceLabel: payload.price_label,
        priceAmount: payload.price_amount,
        nextMeetSchedule: payload.next_meet_schedule,
        nextMeetCategories: payload.next_meet_categories,
        packages: payload.packages,
        galleryImages: payload.gallery_images,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Data pengaturan tidak valid.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}