/**
 * Smoke Test Script
 * 
 * Tests all proxy API routes against the configured backend.
 * Run with: npx tsx scripts/smoke.ts
 */

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
const FRONTEND_URL = 'http://localhost:3000';

interface TestResult {
  endpoint: string;
  method: string;
  status: 'PASS' | 'FAIL' | 'SKIP';
  statusCode?: number;
  message?: string;
  headers?: Record<string, string>;
}

const results: TestResult[] = [];

async function testEndpoint(
  endpoint: string,
  method: string = 'GET',
  options: RequestInit = {}
): Promise<TestResult> {
  try {
    const response = await fetch(`${FRONTEND_URL}${endpoint}`, {
      method,
      ...options,
    });

    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      if (key === 'x-request-id' || key === 'idempotency-key') {
        headers[key] = value;
      }
    });

    return {
      endpoint,
      method,
      status: response.ok ? 'PASS' : 'FAIL',
      statusCode: response.status,
      headers,
    };
  } catch (error) {
    return {
      endpoint,
      method,
      status: 'FAIL',
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function runSmokeTests() {
  console.log('🔥 Starting Smoke Tests...\n');
  console.log(`Backend URL: ${BACKEND_URL}`);
  console.log(`Frontend URL: ${FRONTEND_URL}\n`);

  // Test 1: Health Check (Public)
  console.log('Testing /api/health...');
  results.push(await testEndpoint('/api/health'));

  // Test 2: Products List (Public)
  console.log('Testing /api/products (public)...');
  results.push(await testEndpoint('/api/products'));

  // Test 3: Products with filters
  console.log('Testing /api/products with filters...');
  results.push(await testEndpoint('/api/products?investment_type=bond&risk_level=low'));

  // Test 4: Profile (Should 401 without auth)
  console.log('Testing /api/profile/me (should 401)...');
  results.push(await testEndpoint('/api/profile/me'));

  // Test 5: Logs (Should 401 without auth)
  console.log('Testing /api/logs (should 401)...');
  results.push(await testEndpoint('/api/logs'));

  // Test 6: Wallet Topup with Idempotency-Key
  console.log('Testing /api/wallet/topup (should 401, check idempotency)...');
  const topupResult = await testEndpoint('/api/wallet/topup', 'POST', {
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ amount: 1000 }),
  });
  results.push(topupResult);

  // Test 7: Investment with Idempotency-Key
  console.log('Testing /api/investments (should 401, check idempotency)...');
  const investResult = await testEndpoint('/api/investments', 'POST', {
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ product_id: 'test-id', amount: 5000 }),
  });
  results.push(investResult);

  // Test 8: Products Recommend (Should 401 without auth)
  console.log('Testing /api/products/recommend (should 401)...');
  results.push(await testEndpoint('/api/products/recommend'));

  // Test 9: Portfolio (Should 401 without auth)
  console.log('Testing /api/investments/portfolio (should 401)...');
  results.push(await testEndpoint('/api/investments/portfolio'));

  // Print Results
  console.log('\n' + '='.repeat(80));
  console.log('SMOKE TEST RESULTS');
  console.log('='.repeat(80) + '\n');

  const table: Array<{
    Endpoint: string;
    Method: string;
    Status: string;
    Code: string;
    Headers: string;
  }> = [];

  results.forEach((result) => {
    const headerInfo = result.headers
      ? Object.entries(result.headers)
          .map(([k, v]) => `${k}: ${v.substring(0, 8)}...`)
          .join(', ')
      : '-';

    table.push({
      Endpoint: result.endpoint,
      Method: result.method,
      Status: result.status,
      Code: result.statusCode?.toString() || 'N/A',
      Headers: headerInfo || '-',
    });
  });

  console.table(table);

  // Check Idempotency Keys
  console.log('\n' + '='.repeat(80));
  console.log('IDEMPOTENCY KEY VERIFICATION');
  console.log('='.repeat(80) + '\n');

  const topupKey = topupResult.headers?.['idempotency-key'];
  const investKey = investResult.headers?.['idempotency-key'];

  console.log(`POST /api/wallet/topup Idempotency-Key: ${topupKey || 'MISSING ❌'}`);
  console.log(`POST /api/investments Idempotency-Key: ${investKey || 'MISSING ❌'}`);

  if (topupKey && investKey && topupKey !== investKey) {
    console.log('\n✅ Idempotency keys are unique per request');
  } else {
    console.log('\n❌ Idempotency key issue detected');
  }

  // Summary
  const passed = results.filter((r) => r.status === 'PASS').length;
  const failed = results.filter((r) => r.status === 'FAIL').length;

  console.log('\n' + '='.repeat(80));
  console.log('SUMMARY');
  console.log('='.repeat(80));
  console.log(`Total Tests: ${results.length}`);
  console.log(`Passed: ${passed} ✅`);
  console.log(`Failed: ${failed} ${failed > 0 ? '❌' : ''}`);
  console.log('='.repeat(80) + '\n');

  // Expected failures (401s for protected routes)
  const expectedFailures = results.filter(
    (r) => r.statusCode === 401 && r.endpoint.includes('/profile')
  );
  console.log(`Note: ${expectedFailures.length} expected 401s for protected routes without auth\n`);
}

// Run tests
runSmokeTests().catch(console.error);
