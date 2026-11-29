const assert = require('assert');
const mongoose = require('mongoose');
const { deleteNotification } = require('../controllers/notificationController');
const Notification = require('../models/Notification');

async function runInProcessTests() {
  console.log('Testing Task 1 (In-Process): Authenticated DELETE /api/notifications/:id\n');

  const userA_id = new mongoose.Types.ObjectId();
  const userB_id = new mongoose.Types.ObjectId();
  const notifId = new mongoose.Types.ObjectId();

  // Test 1: Invalid ObjectId parameter returns 404
  let status1 = null;
  let json1 = null;
  const req1 = {
    params: { id: 'invalid-id' },
    user: { _id: userA_id },
  };
  const res1 = {
    status: (code) => { status1 = code; return res1; },
    json: (data) => { json1 = data; return res1; },
  };

  await deleteNotification(req1, res1);
  assert.strictEqual(status1, 404, 'Invalid ID must return 404');
  assert.strictEqual(json1.success, false);
  console.log('✅ Test 1 Passed: Invalid ObjectId returns 404');

  // Test 2: Cross-user ownership check
  // Mock findOneAndDelete to verify query receives both _id and userId
  const originalFindOneAndDelete = Notification.findOneAndDelete;
  let filterCaptured = null;

  Notification.findOneAndDelete = function (filter) {
    filterCaptured = filter;
    // Simulate database behavior: match only if both _id and userId match
    if (String(filter._id) === String(notifId) && String(filter.userId) === String(userA_id)) {
      return Promise.resolve({ _id: notifId, userId: userA_id });
    }
    return Promise.resolve(null);
  };

  // User B tries to delete User A's notification
  let status2 = null;
  let json2 = null;
  const req2 = {
    params: { id: notifId.toString() },
    user: { _id: userB_id }, // Acting as User B
  };
  const res2 = {
    status: (code) => { status2 = code; return res2; },
    json: (data) => { json2 = data; return res2; },
  };

  await deleteNotification(req2, res2);
  assert.strictEqual(status2, 404, 'Deleting another user notification must return 404');
  assert.strictEqual(json2.success, false);
  assert.strictEqual(String(filterCaptured._id), notifId.toString());
  assert.strictEqual(String(filterCaptured.userId), userB_id.toString());
  console.log('✅ Test 2 Passed: Ownership check verified - cross-user deletion rejected with 404');

  // Test 3: Authorized owner deletes own notification
  let status3 = null;
  let json3 = null;
  const req3 = {
    params: { id: notifId.toString() },
    user: { _id: userA_id }, // Acting as User A
  };
  const res3 = {
    status: (code) => { status3 = code; return res3; },
    json: (data) => { json3 = data; return res3; },
  };

  await deleteNotification(req3, res3);
  assert.strictEqual(status3, null, 'Successful response calls res.json without error status');
  assert.strictEqual(json3.success, true);
  assert.strictEqual(json3.message, 'Notification deleted successfully.');
  assert.strictEqual(json3.id, notifId.toString());
  console.log('✅ Test 3 Passed: Authenticated owner successfully deletes notification (success: true)');

  // Test 4: Verify route mounting in notificationRoutes.js
  const notificationRouter = require('../routes/notificationRoutes');
  const deleteRoute = notificationRouter.stack.find(
    (layer) => layer.route && layer.route.path === '/:id' && layer.route.methods.delete
  );
  assert.ok(deleteRoute, 'DELETE /:id must be registered on notificationRouter');
  console.log('✅ Test 4 Passed: DELETE /:id route is correctly registered in notificationRoutes.js');

  // Restore mocks
  Notification.findOneAndDelete = originalFindOneAndDelete;

  console.log('\n🎉 ALL TASK 1 TESTS PASSED SUCCESSFULLY!\n');
}

runInProcessTests().catch((err) => {
  console.error('❌ In-process test failed:', err);
  process.exit(1);
});
