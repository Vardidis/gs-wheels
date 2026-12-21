const bcrypt = require('bcryptjs');
const { mongooseConnect } = require('../lib/mongoose');
const AdminUser = require('../models/AdminUser');
const { signPanelToken, getBearerToken, verifyPanelToken } = require('../lib/panelAuth');

async function login(req, res) {
    try {
        const username = String(req.body?.username || '')
            .trim()
            .toLowerCase();
        const password = String(req.body?.password || '');

        if (!username || !password) {
            return res.status(400).json({ success: false, error: 'Missing credentials' });
        }

        await mongooseConnect();
        const user = await AdminUser.findOne({ username });
        if (!user) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        const match = await bcrypt.compare(password, user.passwordHash);
        if (!match) {
            return res.status(401).json({ success: false, error: 'Invalid credentials' });
        }

        const token = signPanelToken(user);
        return res.status(200).json({
            success: true,
            token,
            user: { username: user.username },
        });
    } catch (error) {
        console.error('Login failed:', error.message);
        return res.status(500).json({ success: false, error: 'Login failed' });
    }
}

async function session(req, res) {
    const token = getBearerToken(req);
    if (!token) {
        return res.status(401).json({ ok: false });
    }
    const payload = verifyPanelToken(token);
    if (!payload) {
        return res.status(401).json({ ok: false });
    }
    return res.status(200).json({
        ok: true,
        user: { username: payload.username },
    });
}

module.exports = { login, session };