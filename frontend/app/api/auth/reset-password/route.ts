import { type NextRequest, NextResponse } from "next/server"
import { ResetPasswordDtoSchema } from "@/lib/zod-schemas"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = ResetPasswordDtoSchema.parse(body)

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/reset-password`, {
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

    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json(
      { message: "Invalid request", error: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 },
    )
  }
}
