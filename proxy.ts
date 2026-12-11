import { NextResponse, type NextRequest } from "next/server";

// /api altındaki yazma isteklerinde (POST, PATCH, DELETE) API anahtarı ister.
// Okuma (GET) istekleri herkese açık kalır.
export function proxy(request: NextRequest) {
  const yazmaIstegi = request.method !== "GET";
  const anahtar = request.headers.get("x-api-anahtari");

  if (yazmaIstegi && (!process.env.API_ANAHTARI || anahtar !== process.env.API_ANAHTARI)) {
    return NextResponse.json(
      { hata: { mesaj: "Geçerli bir API anahtarı gerekli" } },
      { status: 401 }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
