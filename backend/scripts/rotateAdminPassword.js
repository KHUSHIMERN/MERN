const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');

/**
 * Safe Admin Password Rotation Script
 *
 * Requirements:
 * - Reads ADMIN_EMAIL (default: 'admin@indore.org') and NEW_ADMIN_PASSWORD from environment variables.
 * - Never prints passwords, secrets, or connection strings in logs.
 * - Preserves existing user _id, event ownership, role, and verification status.
 * - Revokes any existing refresh tokens to invalidate stale sessions.
 */
async function rotateAdminPassword() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@indore.org').trim().toLowerCase();
  const newPassword = process.env.NEW_ADMIN_PASSWORD;

  if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
    console.error('❌ Error: NEW_ADMIN_PASSWORD environment variable is required and must be at least 8 characters.');
    console.error('Usage: $env:NEW_ADMIN_PASSWORD="YourStrongPassword"; node scripts/rotateAdminPassword.js');
    process.exit(1);
  }

  try {
    console.log('🔄 Connecting to MongoDB database...');
    await connectDB();

    console.log(`🔍 Locating administrator account: ${adminEmail}...`);
    const adminUser = await User.findOne({ email: adminEmail });

    if (!adminUser) {
      console.error(`❌ Error: Administrator account '${adminEmail}' not found in MongoDB.`);
      process.exit(1);
    }

    if (adminUser.role !== 'admin') {
      console.error(`❌ Error: User '${adminEmail}' does not have the 'admin' role (current role: '${adminUser.role}').`);
      process.exit(1);
    }

    const previousId = adminUser._id.toString();
    console.log(`ℹ️ Located administrator [ID: ${previousId}]. Updating password hash...`);

    // Hash the password with bcrypt (12 rounds)
    const salt = await bcrypt.genSalt(12);
    adminUser.password = await bcrypt.hash(newPassword, salt);
    // Explicitly bypass pre('save') re-hashing by saving directly via update or pre-hashed
    await User.updateOne(
      { _id: adminUser._id },
      { $set: { password: adminUser.password, updatedAt: new Date() } }
    );

    // Verify _id was preserved
    const verifiedAdmin = await User.findById(adminUser._id);
    if (!verifiedAdmin || verifiedAdmin._id.toString() !== previousId) {
      throw new Error('Integrity check failed: Administrator _id changed unexpectedly!');
    }

    // Revoke all existing refresh tokens for this admin
    const revokeResult = await RefreshToken.updateMany(
      { user: adminUser._id, revokedAt: null },
      { $set: { revokedAt: new Date(), revokedReason: 'Administrative password rotation' } }
    );

    console.log('✅ Admin password rotated successfully!');
    console.log(`   Account:    ${verifiedAdmin.email}`);
    console.log(`   MongoDB ID: ${verifiedAdmin._id} (Preserved ✓)`);
    console.log(`   Role:       ${verifiedAdmin.role} (Preserved ✓)`);
    console.log(`   Verified:   ${verifiedAdmin.isVerified ? 'YES' : 'NO'}`);
    console.log(`   Sessions:   Revoked ${revokeResult.modifiedCount} active refresh token(s) ✓`);
    console.log('\n🔒 Next: Verify that the old default password is rejected and the new password authenticates.');

    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to rotate administrator password:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  rotateAdminPassword();
}

module.exports = rotateAdminPassword;
