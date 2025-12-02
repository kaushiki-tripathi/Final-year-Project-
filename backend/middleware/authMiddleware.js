import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  let accessToken = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    accessToken = authHeader.split(' ')[1];
  }

  // --- THIS IS THE NEW LOGIC ---

  // 1. First, try to verify the Access Token
  if (accessToken) {
    try {
      const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);
      req.user = decoded; // { id, name, role }
      return next(); // Token is valid, proceed
    } catch (err) {
      // Access Token is invalid or expired, proceed to check refresh token...
    }
  }

  // 2. If Access Token failed or was missing, try the Refresh Token (from cookie)
  const refreshToken = req.cookies && req.cookies.token;
  if (!refreshToken) {
    // If no access token AND no refresh token, user is not logged in
    return res.status(401).json({ message: 'No token provided. Please log in.' });
  }

  try {
    // 3. Verify the Refresh Token
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    // We trust the refresh token's payload (which has the role)
    req.user = decoded; // { id, role }
    return next();
  } catch (err) {
    // Both tokens are bad.
    return res.status(401).json({ message: 'Session invalid or expired. Please log in again.' });
  }
};

export const requireRole = (role) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  if (req.user.role !== role) return res.status(403).json({ message: 'Forbidden: insufficient role' });
  return next();
};

export default { verifyToken, requireRole };