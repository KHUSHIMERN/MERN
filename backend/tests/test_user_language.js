const assert = require('assert');
const mongoose = require('mongoose');
const User = require('../models/User');

async function testUserLanguageEnum() {
  console.log('Testing Task 3: User Model Language Enum & Data Compatibility\n');

  // Test 1: Verify existing data compatibility ('en', 'hi')
  const userEn = new User({
    name: 'English User',
    email: 'en@example.com',
    password: 'password123',
    role: 'resident',
    preferredLanguage: 'en',
    language: 'en',
  });
  const errEn = userEn.validateSync();
  assert.strictEqual(errEn, undefined, 'Existing language "en" must remain valid');
  console.log('✅ Test 1: Existing language "en" is valid (Backward compatibility verified)');

  const userHi = new User({
    name: 'Hindi User',
    email: 'hi@example.com',
    password: 'password123',
    role: 'resident',
    preferredLanguage: 'hi',
    language: 'hi',
  });
  const errHi = userHi.validateSync();
  assert.strictEqual(errHi, undefined, 'Existing language "hi" must remain valid');
  console.log('✅ Test 2: Existing language "hi" is valid (Backward compatibility verified)');

  // Test 2: Verify newly added 'kn' (Kannada)
  const userKn = new User({
    name: 'Kannada User',
    email: 'kn@example.com',
    password: 'password123',
    role: 'resident',
    preferredLanguage: 'kn',
    language: 'kn',
  });
  const errKn = userKn.validateSync();
  assert.strictEqual(errKn, undefined, 'Newly added language "kn" must validate successfully');
  console.log('✅ Test 3: Newly added language "kn" (Kannada) validates successfully with 0 errors');

  // Test 3: Verify rejection of invalid languages
  const userInvalid = new User({
    name: 'Invalid Language User',
    email: 'invalid@example.com',
    password: 'password123',
    role: 'resident',
    preferredLanguage: 'fr',
    language: 'fr',
  });
  const errInvalid = userInvalid.validateSync();
  assert.ok(errInvalid, 'Invalid language "fr" must fail validation');
  assert.ok(errInvalid.errors.preferredLanguage, 'preferredLanguage must have validation error for "fr"');
  assert.ok(errInvalid.errors.language, 'language must have validation error for "fr"');
  console.log('✅ Test 4: Invalid language correctly rejected by Mongoose schema enum');

  // Test 4: Verify default value remains 'en'
  const userDefault = new User({
    name: 'Default User',
    email: 'default@example.com',
    password: 'password123',
  });
  assert.strictEqual(userDefault.preferredLanguage, 'en', 'Default preferredLanguage must be "en"');
  assert.strictEqual(userDefault.language, 'en', 'Default language must be "en"');
  console.log('✅ Test 5: Default language remains "en" when unspecified');

  console.log('\n🎉 ALL TASK 3 TESTS PASSED SUCCESSFULLY!\n');
}

testUserLanguageEnum().catch((err) => {
  console.error('❌ Task 3 test failed:', err);
  process.exit(1);
});
