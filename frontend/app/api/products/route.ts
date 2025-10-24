import { type NextRequest, NextResponse } from "next/server"
import { CreateProductDtoSchema } from "@/lib/zod-schemas"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const queryString = searchParams.toString()

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products${queryString ? "?" + queryString : ""}`, {
      headers: {
        "x-request-id": crypto.randomUUID(),
      },
    })

    if (!response.ok) {
      return NextResponse.json({ message: "Failed to fetch products" }, { status: response.status })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("session")?.value
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 })

    const body = await request.json()
    const validated = CreateProductDtoSchema.parse(body)

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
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
    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { message: "Invalid request", error: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 }
    )
  }
}
