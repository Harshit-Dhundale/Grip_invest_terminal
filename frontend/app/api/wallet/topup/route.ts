// frontend/app/api/wallet/topup/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { apiUrl } from '@/lib/api';

export async function POST(req: NextRequest) {
  // Accept either cookie name; fall back gracefully
  const token =
    cookies().get('access_token')?.value ||
    cookies().get('jwt')?.value ||
    cookies().get('session')?.value;

  if (!token) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  }

  // Be tolerant of malformed JSON
  const body = await req.json().catch(() => ({}));

  // Reuse inbound IDs if provided; otherwise generate fresh ones
  const xreq = req.headers.get('x-request-id') ?? crypto.randomUUID();
  const idem =
    req.headers.get('idempotency-key') ?? `topup-${crypto.randomUUID()}`;

  const resp = await fetch(apiUrl('/wallet/topup'), {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${token}`,
      'x-request-id': xreq,
      'idempotency-key': idem,
    },
    body: JSON.stringify(body),
  });

  const data = await resp.json().catch(() => ({}));
  return NextResponse.json(data, { status: resp.status });
}
