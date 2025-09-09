/**
 * Basic health check test for GiftBridge Orchestrator
 * Following testing patterns from rules/global/testing.md
 */
import http from 'http';
import { strict as assert } from 'assert';

const BASE_URL = 'http://localhost:4000';

async function makeRequest(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 4000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: data ? JSON.parse(data) : null
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: data
          });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

async function testHealthEndpoint() {
  console.log('Testing health endpoint...');
  
  const response = await makeRequest('/api/v1/health');
  
  assert.equal(response.statusCode, 200, 'Health endpoint should return 200');
  assert.equal(response.data.success, true, 'Health response should be successful');
  assert.equal(response.data.data.status, 'healthy', 'Status should be healthy');
  
  console.log('✅ Health endpoint test passed');
}

async function testApiDocs() {
  console.log('Testing API docs endpoint...');
  
  const response = await makeRequest('/api/v1/docs');
  
  assert.equal(response.statusCode, 200, 'Docs endpoint should return 200');
  assert.equal(response.data.success, true, 'Docs response should be successful');
  assert.ok(response.data.data.endpoints, 'Should contain endpoints documentation');
  
  console.log('✅ API docs test passed');
}

async function testNotFoundEndpoint() {
  console.log('Testing 404 handling...');
  
  const response = await makeRequest('/api/v1/nonexistent');
  
  assert.equal(response.statusCode, 404, 'Non-existent endpoint should return 404');
  assert.equal(response.data.success, false, 'Error response should not be successful');
  assert.equal(response.data.error.code, 'NOT_FOUND', 'Should return NOT_FOUND error');
  
  console.log('✅ 404 handling test passed');
}

async function testCorsHeaders() {
  console.log('Testing CORS headers...');
  
  const response = await makeRequest('/api/v1/health', 'OPTIONS');
  
  assert.equal(response.statusCode, 200, 'OPTIONS request should return 200');
  assert.ok(response.headers['access-control-allow-origin'], 'Should include CORS origin header');
  assert.ok(response.headers['access-control-allow-methods'], 'Should include CORS methods header');
  
  console.log('✅ CORS headers test passed');
}

async function runTests() {
  try {
    console.log('🧪 Running GiftBridge Orchestrator tests...\n');
    
    await testHealthEndpoint();
    await testApiDocs();
    await testNotFoundEndpoint();
    await testCorsHeaders();
    
    console.log('\n✅ All tests passed! GiftBridge Orchestrator is working correctly.');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Only run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests();
}

export { runTests };
