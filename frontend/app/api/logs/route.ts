import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("session")?.value
    if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 })

    const searchParams = request.nextUrl.searchParams
    const queryString = searchParams.toString()

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/logs${queryString ? "?" + queryString : ""}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "x-request-id": crypto.randomUUID(),
      },
    })

    if (!response.ok) {
      return NextResponse.json({ message: "Failed to fetch logs" }, { status: response.status })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
