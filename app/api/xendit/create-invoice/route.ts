import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      invoiceNumber,
      memberId,
      fullName,
      email,
      whatsapp,
      shirtSize,
      packageTitle,
      trackName,
      addressOrArea,
      amount,
    } = body;

    const secretKey = process.env.XENDIT_SECRET_KEY;
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    if (!secretKey) {
      return NextResponse.json(
        { error: "XENDIT_SECRET_KEY belum diatur di .env.local" },
        { status: 500 }
      );
    }

    // Encode Basic Auth Xendit (SecretKey + ":")
    const authHeader = `Basic ${Buffer.from(`${secretKey}:`).toString("base64")}`;

    // Parameter URL redirect saat pembayaran berhasil di Xendit
    const successParams = new URLSearchParams({
      payment: "success",
      inv: invoiceNumber,
      member: memberId,
      name: fullName,
      email,
      wa: whatsapp,
      shirt: shirtSize,
      pkg: packageTitle,
      track: trackName,
      addr: addressOrArea,
    });

    const response = await fetch("https://api.xendit.co/v2/invoices", {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        external_id: invoiceNumber,
        amount: amount || 100000,
        payer_email: email,
        description: `Registrasi Akun JRA (${memberId}) - Starter Kit Kaos (${shirtSize}) + ID Card`,
        customer: {
          given_names: fullName,
          email: email,
          mobile_number: whatsapp,
        },
        items: [
          {
            name: `Starter Kit Member JRA (Kaos ${shirtSize} + ID Card)`,
            quantity: 1,
            price: amount || 100000,
            category: "Membership & Merchandise",
          },
        ],
        currency: "IDR",
        success_redirect_url: `${baseUrl}/trial-class?${successParams.toString()}`,
        failure_redirect_url: `${baseUrl}/trial-class?payment=failed`,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.message || "Gagal membuat invoice Xendit" },
        { status: response.status }
      );
    }

    return NextResponse.json({
      invoiceUrl: data.invoice_url,
      invoiceId: data.id,
    });
  } catch (error) {
    console.error("Xendit Error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server saat menghubungi Xendit" },
      { status: 500 }
    );
  }
}