import { type NextRequest, NextResponse } from "next/server"
import { LoginDtoSchema, LoginResponseSchema } from "@/lib/zod-schemas"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = LoginDtoSchema.parse(body)

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-request-id": crypto.randomUUID(),
      },
      body: JSON.stringify(validated),
    })

    if (!response.ok) {
      const error = await response.json()
      return NextResponse.json(error, { status: response.status })
    }

    const data = await response.json()
    const validated_response = LoginResponseSchema.parse(data)

    const res = NextResponse.json(validated_response)
    res.cookies.set("session", validated_response.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 3600, // 1 hour
    })

    return res
  } catch (error) {
    return NextResponse.json(
      { message: "Invalid request", error: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 },
    )
  }
}
