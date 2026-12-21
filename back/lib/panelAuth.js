const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.PANEL_JWT_SECRET || 'change-me-panel-jwt-secret';
const JWT_EXPIRES_IN = process.env.PANEL_JWT_EXPIRES_IN || '7d';

function signPanelToken(user) {
    return jwt.sign(
        {
            sub: user._id.toString(),
            username: user.username,
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN },
    );
}

function verifyPanelToken(token) {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch {
        return null;
    }
}

function getBearerToken(req) {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) return null;
    return header.slice(7).trim();
}

function requirePanelAuth(req, res, next) {
    const token = getBearerToken(req);
    if (!token) {
        return res.status(401).json({ success: false, error: 'Unauthorized' });
    }
    const payload = verifyPanelToken(token);
    if (!payload) {
        return res.status(401).json({ success: false, error: 'Invalid or expired token' });
    }
    req.adminUser = payload;
    return next();
}

module.exports = {
    signPanelToken,
    verifyPanelToken,
    getBearerToken,
    requirePanelAuth,
};