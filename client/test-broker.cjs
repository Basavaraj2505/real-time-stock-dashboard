const axios = require('axios').default;
const { io } = require('socket.io-client');

const API_URL = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';

// Test configuration
const ALICE_EMAIL = 'alice@test.com';
const BOB_EMAIL = 'bob@test.com';

async function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runTests() {
  console.log('==================================================');
  console.log('STARTING STOCKPULSE INTEGRATION AND COMPLIANCE TESTS');
  console.log('==================================================\n');

  let aliceToken = '';
  let bobToken = '';
  let aliceId = '';
  let bobId = '';

  // --------------------------------------------------
  // TEST 1: EMAIL LOGIN & JWT GENERATION
  // --------------------------------------------------
  console.log('[Test 1] Testing Email-only login...');
  try {
    const aliceRes = await axios.post(`${API_URL}/auth/login`, { email: ALICE_EMAIL });
    aliceToken = aliceRes.data.token;
    aliceId = aliceRes.data.user._id;
    console.log(`  ✓ Login success for ${ALICE_EMAIL}. User ID: ${aliceId}`);
    console.log(`  ✓ JWT Token generated: ${aliceToken.substring(0, 30)}...`);

    const bobRes = await axios.post(`${API_URL}/auth/login`, { email: BOB_EMAIL });
    bobToken = bobRes.data.token;
    bobId = bobRes.data.user._id;
    console.log(`  ✓ Login success for ${BOB_EMAIL}. User ID: ${bobId}`);
  } catch (err) {
    console.error('  ❌ Test 1 failed:', err.response?.data ?? err.message);
    process.exit(1);
  }

  // --------------------------------------------------
  // TEST 2: VALIDATE EMAIL FORMAT
  // --------------------------------------------------
  console.log('\n[Test 2] Testing email validation on login...');
  try {
    await axios.post(`${API_URL}/auth/login`, { email: 'invalid-email-format' });
    console.error('  ❌ Test 2 failed: Server accepted an invalid email format');
  } catch (err) {
    if (err.response?.status === 400) {
      console.log(`  ✓ Server rejected invalid email (Status 400). Message: "${err.response.data.message}"`);
    } else {
      console.error('  ❌ Test 2 failed with unexpected error:', err.message);
    }
  }

  // --------------------------------------------------
  // TEST 3: STOCK SUBSCRIPTION / UNSUBSCRIPTION APIS
  // --------------------------------------------------
  console.log('\n[Test 3] Testing subscribe/unsubscribe endpoints...');
  const aliceClient = axios.create({ headers: { Authorization: `Bearer ${aliceToken}` } });
  const bobClient = axios.create({ headers: { Authorization: `Bearer ${bobToken}` } });

  try {
    // Clean subscriptions first by unsubscribing all 5 stocks
    const stocks = ['GOOG', 'TSLA', 'AMZN', 'META', 'NVDA'];
    for (const stock of stocks) {
      await aliceClient.post(`${API_URL}/stocks/unsubscribe`, { symbol: stock });
      await bobClient.post(`${API_URL}/stocks/unsubscribe`, { symbol: stock });
    }
    console.log('  ✓ Pre-test database subscriptions reset successfully.');

    // Alice subscribes to GOOG and TSLA
    let subRes = await aliceClient.post(`${API_URL}/stocks/subscribe`, { symbol: 'GOOG' });
    subRes = await aliceClient.post(`${API_URL}/stocks/subscribe`, { symbol: 'TSLA' });
    console.log(`  ✓ Alice subscribed to GOOG & TSLA. Current:`, subRes.data.subscriptions);

    // Bob subscribes to META and NVDA
    subRes = await bobClient.post(`${API_URL}/stocks/subscribe`, { symbol: 'META' });
    subRes = await bobClient.post(`${API_URL}/stocks/subscribe`, { symbol: 'NVDA' });
    console.log(`  ✓ Bob subscribed to META & NVDA. Current:`, subRes.data.subscriptions);

    // Validate different subscriptions exist
    const aliceGet = await aliceClient.get(`${API_URL}/stocks/subscriptions`);
    const bobGet = await bobClient.get(`${API_URL}/stocks/subscriptions`);
    console.log(`  ✓ Verified Alice db subscriptions:`, aliceGet.data.subscriptions);
    console.log(`  ✓ Verified Bob db subscriptions:`, bobGet.data.subscriptions);
  } catch (err) {
    console.error('  ❌ Test 3 failed:', err.response?.data ?? err.message);
    process.exit(1);
  }

  // --------------------------------------------------
  // TEST 4: MULTI-USER SOCKET ROOM ISOLATION & PRICE GEN Ticks
  // --------------------------------------------------
  console.log('\n[Test 4] Testing Socket.IO multi-user connections and room isolation...');
  
  const aliceSocket = io(SOCKET_URL, { auth: { token: aliceToken } });
  const bobSocket = io(SOCKET_URL, { auth: { token: bobToken } });

  let aliceTicks = [];
  let bobTicks = [];

  aliceSocket.on('connect', () => {
    console.log('  ✓ Alice socket connected.');
    // Auto-joins db rooms on backend connect
  });

  bobSocket.on('connect', () => {
    console.log('  ✓ Bob socket connected.');
    // Auto-joins db rooms on backend connect
  });

  aliceSocket.on('stock_price_update', (data) => {
    aliceTicks.push(data);
  });

  bobSocket.on('stock_price_update', (data) => {
    bobTicks.push(data);
  });

  console.log('  Waiting 3.5 seconds to collect real-time ticks...');
  await delay(3500);

  // Close connections
  aliceSocket.disconnect();
  bobSocket.disconnect();
  console.log('  ✓ Sockets disconnected.');

  // Verify Alice ticks
  console.log(`\n  Alice received ${aliceTicks.length} ticks:`);
  aliceTicks.forEach(t => console.log(`    - [Alice Channel] ${t.symbol}: $${t.price} (Direction: ${t.direction})`));

  // Verify Bob ticks
  console.log(`  Bob received ${bobTicks.length} ticks:`);
  bobTicks.forEach(t => console.log(`    - [Bob Channel] ${t.symbol}: $${t.price} (Direction: ${t.direction})`));

  // Assertions for room-isolation
  const aliceOnlySubscribed = aliceTicks.every(t => t.symbol === 'GOOG' || t.symbol === 'TSLA');
  const bobOnlySubscribed = bobTicks.every(t => t.symbol === 'META' || t.symbol === 'NVDA');

  if (aliceOnlySubscribed && aliceTicks.length > 0) {
    console.log('\n  ✓ PASS: Alice ONLY received prices for GOOG & TSLA.');
  } else {
    console.error('\n  ❌ FAIL: Alice received unauthorized stock tickers:', [...new Set(aliceTicks.map(t => t.symbol))]);
  }

  if (bobOnlySubscribed && bobTicks.length > 0) {
    console.log('  ✓ PASS: Bob ONLY received prices for META & NVDA.');
  } else {
    console.error('  ❌ FAIL: Bob received unauthorized stock tickers:', [...new Set(bobTicks.map(t => t.symbol))]);
  }

  // --------------------------------------------------
  // TEST 5: UNSUBSCRIBE ROOM EXIT TEST
  // --------------------------------------------------
  console.log('\n[Test 5] Testing socket leave room on unsubscribe...');
  const aliceSocket2 = io(SOCKET_URL, { auth: { token: aliceToken } });
  
  let aliceTicks2 = [];
  aliceSocket2.on('stock_price_update', (data) => {
    aliceTicks2.push(data);
  });

  await delay(1500); // Wait for connect & initial ticks
  
  console.log('  Unsubscribing Alice from TSLA via API...');
  await aliceClient.post(`${API_URL}/stocks/unsubscribe`, { symbol: 'TSLA' });
  
  // Inform socket to leave the room (simulating dashboard logic)
  aliceSocket2.emit('unsubscribe_stock', { symbol: 'TSLA' });
  console.log('  ✓ Sent unsubscribe_stock socket room exit event for TSLA');

  aliceTicks2 = []; // Reset tick collector
  console.log('  Collecting ticks for 2.5 seconds post-unsubscribe...');
  await delay(2500);
  
  aliceSocket2.disconnect();

  console.log('  Alice received ticks post-unsubscribe:');
  aliceTicks2.forEach(t => console.log(`    - [Alice Channel 2] ${t.symbol}: $${t.price}`));

  const hasTslaPostUnsub = aliceTicks2.some(t => t.symbol === 'TSLA');
  if (!hasTslaPostUnsub && aliceTicks2.length > 0) {
    console.log('  ✓ PASS: Alice no longer received TSLA updates after unsubscribing.');
  } else {
    console.error('  ❌ FAIL: Alice still received TSLA ticks after unsubscribing!');
  }

  // --------------------------------------------------
  // TEST 6: VERIFY DATABASE PERSISTENCE
  // --------------------------------------------------
  console.log('\n[Test 6] Testing MongoDB/Local DB persistence across connections...');
  try {
    const finalAliceGet = await aliceClient.get(`${API_URL}/stocks/subscriptions`);
    console.log('  ✓ Alice database subscriptions currently:', finalAliceGet.data.subscriptions);
    if (finalAliceGet.data.subscriptions.length === 1 && finalAliceGet.data.subscriptions[0] === 'GOOG') {
      console.log('  ✓ PASS: Alice persistence verified (exactly [GOOG] exists in DB).');
    } else {
      console.error('  ❌ FAIL: Alice subscriptions do not match expected persisted values');
    }
  } catch (err) {
    console.error('  ❌ Test 6 failed:', err.message);
  }

  console.log('\n==================================================');
  console.log('ALL TESTS COMPLETED');
  console.log('==================================================');
}

runTests();
