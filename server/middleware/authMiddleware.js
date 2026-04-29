import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Protect Middleware
 * Verifies the JWT token from the Authorization header.
 * Attaches the authenticated user to req.user for downstream handlers.
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Token must be sent as: Authorization: Bearer <token>
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized — no token provided',
      });
    }

    // Verify token signature and expiry
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request (exclude password)
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized — user no longer exists',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    // Handle expired or malformed tokens
    const message =
      error.name === 'TokenExpiredError'
        ? 'Not authorized — token expired'
        : 'Not authorized — invalid token';

    return res.status(401).json({ success: false, message });
  }
};

export default protect;
