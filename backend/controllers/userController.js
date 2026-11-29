const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');

// Helper to extract user from token if available
const getAuthenticatedUser = async (req) => {
  if (req.user) return req.user;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
      if (decoded && decoded.id) {
        const found = await User.findById(decoded.id);
        if (found) return found;
      }
    } catch (e) {
      // Continue
    }
  }
  return null;
};

// @desc    Get current user profile
// @route   GET /api/users/profile
// @access  Private
exports.getUserProfile = async (req, res) => {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    const safeData = user.toSafeObject ? user.toSafeObject() : {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      preferredTimezone: user.preferredTimezone,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
    return res.json({ success: true, data: safeData });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user preferred timezone
// @route   PATCH /api/users/profile
// @access  Private
exports.updateUserProfile = async (req, res) => {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { preferredTimezone } = req.body;

    if (preferredTimezone) {
      try {
        Intl.DateTimeFormat(undefined, { timeZone: preferredTimezone });
      } catch (e) {
        return res.status(400).json({ success: false, message: `Invalid IANA timezone identifier: '${preferredTimezone}'` });
      }
    }

    user.preferredTimezone = preferredTimezone || null;
    await user.save();

    const safeData = user.toSafeObject ? user.toSafeObject() : {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      preferredTimezone: user.preferredTimezone,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
    return res.json({ success: true, data: safeData });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};
