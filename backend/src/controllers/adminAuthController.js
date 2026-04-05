const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const logger = require('../utils/logger');

const signToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '1d' });

// POST /api/admin/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin || !(await admin.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid admin credentials' });

    const token = signToken(admin._id, 'admin');
    res.json({
      success: true, token,
      admin: { id: admin._id, name: admin.name, email: admin.email, permissions: admin.permissions },
    });
  } catch (err) {
    logger.error('Admin login error: ' + err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/auth/me
exports.getMe = async (req, res) => {
  res.json({ success: true, admin: req.admin });
};
