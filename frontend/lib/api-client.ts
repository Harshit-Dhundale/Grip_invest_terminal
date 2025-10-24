export async function apiCall<T>(
  endpoint: string,
  options: RequestInit & { requiresIdempotency?: boolean } = {},
): Promise<T> {
  const { requiresIdempotency, ...fetchOptions } = options

  const headers = new Headers(fetchOptions.headers || {})

  // Add x-request-id for traceability
  if (!headers.has("x-request-id")) {
    headers.set("x-request-id", crypto.randomUUID())
  }

  // Add Idempotency-Key for state-changing operations
  if (requiresIdempotency && !headers.has("Idempotency-Key")) {
    headers.set("Idempotency-Key", crypto.randomUUID())
  }

  const response = await fetch(endpoint, {
    ...fetchOptions,
    headers,
    credentials: "include",
  })

  if (!response.ok) {
    if (response.status === 401) {
      // JWT expired or invalid - redirect to login
      if (typeof window !== "undefined") {
        window.location.href = "/auth/login"
      }
    }

    const error = await response.json().catch(() => ({}))
    throw new Error(error.message || `API error: ${response.status}`)
  }

  return response.json()
}
