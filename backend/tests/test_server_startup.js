const assert = require('assert');
const http = require('http');

async function runStartupTests() {
  console.log('Testing Task 4: Server Startup & Database Resilience\n');

  // Test 1: Syntax check
  console.log('Checking syntax of modified backend files...');
  require('../config/db');
  require('../server');
  console.log('✅ Test 1: db.js and server.js load without syntax errors');

  // Test 2: In production mode, connecting to unreachable DB throws and blocks in-memory fallback
  const originalNodeEnv = process.env.NODE_ENV;
  const originalMongoUri = process.env.MONGO_URI;
  const originalMongoTimeout = process.env.MONGO_TIMEOUT_MS;

  try {
    process.env.NODE_ENV = 'production';
    process.env.MONGO_URI = 'mongodb://127.0.0.1:19999/unreachable_db_test';
    process.env.MONGO_TIMEOUT_MS = '500'; // Fail fast in 500ms

    // Clear require cache to re-evaluate with test env
    delete require.cache[require.resolve('../config/db')];
    const connectDB = require('../config/db');

    let threwError = false;
    try {
      await connectDB();
    } catch (err) {
      threwError = true;
      assert.ok(
        err.message.includes('Production database connection failed') ||
        err.message.includes('Temporary storage disallowed'),
        `Error message must indicate production safety: ${err.message}`
      );
      assert.strictEqual(connectDB.isConnectedToMongoDB, false, 'isConnectedToMongoDB must be false');
    }
    assert.strictEqual(threwError, true, 'Production mode must reject unreachable DB connection');
    console.log('✅ Test 2: Production mode strictly blocks silent in-memory DB fallback and throws clear fatal error');
  } finally {
    process.env.NODE_ENV = originalNodeEnv;
    process.env.MONGO_URI = originalMongoUri;
    process.env.MONGO_TIMEOUT_MS = originalMongoTimeout;
    delete require.cache[require.resolve('../config/db')];
  }

  // Test 3: In development mode, connecting to unreachable DB times out gracefully without hanging
  try {
    process.env.NODE_ENV = 'development';
    process.env.MONGO_URI = 'mongodb://127.0.0.1:19999/unreachable_db_test';
    process.env.MONGO_TIMEOUT_MS = '500'; // 500ms timeout
    process.env.ENABLE_MEMORY_DB = 'false'; // In-memory DB disabled

    delete require.cache[require.resolve('../config/db')];
    const connectDB = require('../config/db');

    const startTime = Date.now();
    const result = await connectDB();
    const duration = Date.now() - startTime;

    assert.strictEqual(result, null, 'connectDB must return null when offline in dev');
    assert.strictEqual(connectDB.isConnectedToMongoDB, false, 'isConnectedToMongoDB must be false');
    assert.ok(duration < 3000, `connectDB must fail fast within timeout, took ${duration}ms`);
    console.log(`✅ Test 3: Dev mode times out gracefully in ${duration}ms and returns null without hanging`);
  } finally {
    process.env.NODE_ENV = originalNodeEnv;
    process.env.MONGO_URI = originalMongoUri;
    process.env.MONGO_TIMEOUT_MS = originalMongoTimeout;
    delete require.cache[require.resolve('../config/db')];
  }

  // Test 4: Verify server.js startServer binds and listens even when database is offline in dev
  try {
    process.env.NODE_ENV = 'development';
    process.env.MONGO_URI = 'mongodb://127.0.0.1:19999/unreachable_db_test';
    process.env.MONGO_TIMEOUT_MS = '500';
    process.env.ENABLE_MEMORY_DB = 'false';
    process.env.PORT = '0'; // Ephemeral port to avoid conflicts

    delete require.cache[require.resolve('../config/db')];
    delete require.cache[require.resolve('../server')];
    const serverModule = require('../server');

    const serverInstance = await serverModule.startServer();
    assert.ok(serverInstance, 'startServer must return listening server instance');
    const port = serverInstance.address().port;
    assert.ok(port > 0, `Server must bind to valid port, got ${port}`);
    console.log(`✅ Test 4: server.js startServer successfully bound and listening on port ${port} with offline DB`);

    // Verify server.listening is true
    assert.strictEqual(serverInstance.listening, true, 'Server must be actively listening');
    console.log('✅ Test 5: serverInstance.listening is verified as true');
    serverInstance.close();
  } finally {
    process.env.NODE_ENV = originalNodeEnv;
    process.env.MONGO_URI = originalMongoUri;
    process.env.MONGO_TIMEOUT_MS = originalMongoTimeout;
    delete require.cache[require.resolve('../config/db')];
    delete require.cache[require.resolve('../server')];
  }

  console.log('\n🎉 ALL TASK 4 TESTS PASSED SUCCESSFULLY!\n');
}

runStartupTests().catch((err) => {
  console.error('❌ Task 4 test failed:', err);
  process.exit(1);
});
