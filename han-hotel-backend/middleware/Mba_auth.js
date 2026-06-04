/**
 * MIDDLEWARE XAC THUC JWT
 * File: middleware/auth.js
 */
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'han_hotel_secret_key_2026';

/**
 * Kiem tra token JWT
 */
function authMiddleware(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Khong co token xac thuc. Vui long dang nhap.'
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(403).json({
            success: false,
            message: 'Token het han hoac khong hop le.'
        });
    }
}

/**
 * Kiem tra vai tro Admin
 */
function adminMiddleware(req, res, next) {
    if (req.user && req.user.MaVaiTro === 1) {
        next();
    } else {
        return res.status(403).json({
            success: false,
            message: 'Ban khong co quyen truy cap trang nay.'
        });
    }
}

/**
 * Tao token JWT
 */
function generateToken(payload) {
    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    });
}

module.exports = { authMiddleware, adminMiddleware, generateToken };
