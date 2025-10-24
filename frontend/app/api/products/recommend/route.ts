import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("session")?.value
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 })

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/recommend`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "x-request-id": crypto.randomUUID(),
      },
    })

    if (!response.ok) {
      const error = await response.json()
      return NextResponse.json(error, { status: response.status })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch recommendations" },
      { status: 500 }
    )
  }
}
