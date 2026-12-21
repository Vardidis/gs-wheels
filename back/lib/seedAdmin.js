const bcrypt = require('bcryptjs');
const { mongooseConnect } = require('./mongoose');
const AdminUser = require('../models/AdminUser');

const DEFAULT_ADMIN_USERNAME = 'admin';
const DEFAULT_ADMIN_PASSWORD = 'admin1234';

async function seedAdminUsers() {
    await mongooseConnect();

    const username = (
        process.env.PANEL_SEED_ADMIN_USERNAME || DEFAULT_ADMIN_USERNAME
    )
        .trim()
        .toLowerCase();

    const plainPassword = process.env.PANEL_SEED_ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;

    const existing = await AdminUser.findOne({ username });
    if (existing) {
        return { seeded: false, username };
    }

    const passwordHash = await bcrypt.hash(plainPassword, 12);
    await AdminUser.create({ username, passwordHash });
    console.log(`Seeded panel admin user "${username}"`);
    return { seeded: true, username };
}

module.exports = { seedAdminUsers, DEFAULT_ADMIN_USERNAME };