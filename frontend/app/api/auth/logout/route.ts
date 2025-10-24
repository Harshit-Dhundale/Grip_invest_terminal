import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const res = NextResponse.json({ ok: true })
  res.cookies.delete("session")
  return res
}
